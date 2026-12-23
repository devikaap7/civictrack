import os
import json
import uuid
from datetime import datetime, timezone
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

from .config import Config
from .models import db, User, Department, Complaint, Assignment, StatusHistory, Notification, Feedback
from .ai_utils import haversine_km, classify_priority, recommend_department_name, classify_image_filename
from .seed import seed_initial_data


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    CORS(app)
    JWTManager(app)
    db.init_app(app)

    with app.app_context():
        db.create_all()
        if not app.config.get("TESTING"):
            seed_initial_data()

    def current_user():
        uid = get_jwt_identity()
        return db.session.get(User, int(uid)) if uid else None

    def notify(user_id, complaint_id, message):
        db.session.add(Notification(user_id=user_id, complaint_id=complaint_id, message=message))

    @app.route("/uploads/<path:filename>")
    def serve_upload(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    # ---------------- PUBLIC STATS ----------------
    @app.route("/api/public/stats", methods=["GET"])
    def public_stats():
        total = Complaint.query.count()
        resolved = Complaint.query.filter_by(status="Resolved").count()
        in_progress = Complaint.query.filter(Complaint.status.in_(["Assigned", "In Progress"])).count()
        citizens = User.query.filter_by(role="citizen").count()
        return jsonify({"total": total, "resolved": resolved, "in_progress": in_progress, "citizens": citizens})

    # ---------------- AUTH ----------------
    @app.route("/api/auth/register", methods=["POST"])
    def register():
        data = request.get_json() or {}
        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""
        phone = (data.get("phone") or "").strip()
        role = data.get("role", "citizen")
        if role not in ("citizen", "authority", "admin"):
            role = "citizen"

        if not name or not email or len(password) < 6:
            return jsonify({"error": "Name, valid email, and password (min 6 chars) are required"}), 400
        if not any(c.isupper() for c in password):
            return jsonify({"error": "Password must contain at least one capital letter"}), 400
        if not any(not c.isalnum() for c in password):
            return jsonify({"error": "Password must contain at least one special character"}), 400
        for i in range(len(password) - 2):
            if password[i].isdigit() and password[i + 1].isdigit() and password[i + 2].isdigit():
                d1, d2, d3 = int(password[i]), int(password[i + 1]), int(password[i + 2])
                if (d2 - d1 == 1 and d3 - d2 == 1) or (d1 - d2 == 1 and d2 - d3 == 1):
                    return jsonify({"error": "Password must not contain continuous numbers (e.g. 123 or 321)"}), 400
        if User.query.filter_by(email=email).first():
            return jsonify({"error": "Email already registered"}), 409

        user = User(name=name, email=email, phone=phone, password_hash=generate_password_hash(password), role=role)
        db.session.add(user)
        db.session.commit()
        token = create_access_token(identity=str(user.id))
        return jsonify({"access_token": token, "user": user.to_dict()}), 201

    @app.route("/api/auth/login", methods=["POST"])
    def login():
        data = request.get_json() or {}
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""
        user = User.query.filter_by(email=email).first()
        if not user or not check_password_hash(user.password_hash, password):
            return jsonify({"error": "Invalid email or password"}), 401
        token = create_access_token(identity=str(user.id))
        return jsonify({"access_token": token, "user": user.to_dict()})

    @app.route("/api/auth/profile", methods=["GET", "PUT"])
    @jwt_required()
    def profile():
        user = current_user()
        if not user:
            return jsonify({"error": "User not found"}), 404
        if request.method == "PUT":
            data = request.get_json() or {}
            if data.get("name"):
                user.name = data["name"].strip()
            if "phone" in data:
                user.phone = (data.get("phone") or "").strip()
            db.session.commit()
        return jsonify({"user": user.to_dict()})

    # ---------------- COMPLAINTS ----------------
    @app.route("/api/complaints", methods=["GET"])
    @jwt_required(optional=True)
    def list_complaints():
        user = current_user()
        q = Complaint.query

        if request.args.get("mine") == "true" and user:
            q = q.filter_by(user_id=user.id)

        status = request.args.get("status")
        if status:
            q = q.filter_by(status=status)

        category = request.args.get("category")
        if category:
            q = q.filter_by(category=category)

        search = (request.args.get("search") or "").strip()
        if search:
            like = f"%{search}%"
            q = q.filter(
                db.or_(
                    Complaint.title.ilike(like),
                    Complaint.complaint_code.ilike(like),
                    Complaint.address.ilike(like),
                )
            )

        items = q.order_by(Complaint.created_at.desc()).all()
        return jsonify({"complaints": [c.to_dict() for c in items]})

    @app.route("/api/complaints/<int:cid>", methods=["GET"])
    def get_complaint(cid):
        c = db.session.get(Complaint, cid)
        if not c:
            return jsonify({"error": "Complaint not found"}), 404
        return jsonify({"complaint": c.to_dict(include_history=True)})

    @app.route("/api/complaints/check-duplicates", methods=["POST"])
    def check_duplicates():
        data = request.get_json() or {}
        lat = float(data.get("latitude", 0))
        lng = float(data.get("longitude", 0))
        category = data.get("category", "")
        candidates = Complaint.query.filter_by(category=category).filter(Complaint.status != "Resolved").all()
        dups = [c.to_dict() for c in candidates if haversine_km(lat, lng, c.latitude, c.longitude) <= 0.5]
        return jsonify({"duplicates": dups})

    @app.route("/api/complaints/classify-image", methods=["POST"])
    def classify_image():
        file = request.files.get("image")
        result = classify_image_filename(file.filename if file else "")
        return jsonify(result)

    @app.route("/api/complaints", methods=["POST"])
    @jwt_required()
    def create_complaint():
        user = current_user()
        title = (request.form.get("title") or "").strip()
        description = (request.form.get("description") or "").strip()
        category = (request.form.get("category") or "").strip()
        address = (request.form.get("address") or "").strip()
        try:
            lat = float(request.form.get("latitude", 28.6139))
            lng = float(request.form.get("longitude", 77.209))
        except ValueError:
            return jsonify({"error": "Invalid coordinates"}), 400

        if not title or not description or not category or not address:
            return jsonify({"error": "All required fields must be provided"}), 400

        saved_images = []
        for f in request.files.getlist("images"):
            if f and f.filename:
                fname = f"{uuid.uuid4().hex}_{secure_filename(f.filename)}"
                f.save(os.path.join(app.config["UPLOAD_FOLDER"], fname))
                saved_images.append(f"/uploads/{fname}")

        priority = classify_priority(title, description, category)
        rec_dept_name = recommend_department_name(category)
        dept = Department.query.filter_by(name=rec_dept_name).first()

        code = f"CT-{datetime.now(timezone.utc).year}-{uuid.uuid4().hex[:6].upper()}"
        complaint = Complaint(
            complaint_code=code,
            user_id=user.id,
            department_id=dept.id if dept else None,
            title=title,
            description=description,
            category=category,
            priority=priority,
            status="Submitted",
            address=address,
            latitude=lat,
            longitude=lng,
            images_json=json.dumps(saved_images),
        )
        db.session.add(complaint)
        db.session.flush()

        db.session.add(
            StatusHistory(
                complaint_id=complaint.id,
                status="Submitted",
                notes="Complaint submitted by citizen.",
                updated_by=user.id,
            )
        )
        notify(user.id, complaint.id, f"Complaint {code} submitted successfully.")
        db.session.commit()
        return jsonify({"complaint": complaint.to_dict(include_history=True)}), 201

    @app.route("/api/complaints/<int:cid>/assign", methods=["POST"])
    @jwt_required()
    def assign_complaint(cid):
        user = current_user()
        if user.role not in ("authority", "admin"):
            return jsonify({"error": "Forbidden"}), 403
        c = db.session.get(Complaint, cid)
        if not c:
            return jsonify({"error": "Complaint not found"}), 404
        data = request.get_json() or {}
        dept_id = data.get("department_id")
        dept = db.session.get(Department, dept_id)
        if not dept:
            return jsonify({"error": "Department not found"}), 404

        c.department_id = dept.id
        if c.status in ("Submitted", "Under Review"):
            c.status = "Assigned"
        db.session.add(Assignment(complaint_id=c.id, department_id=dept.id, assigned_by=user.id))
        db.session.add(
            StatusHistory(
                complaint_id=c.id,
                status=c.status,
                notes=f"Assigned to {dept.name}.",
                updated_by=user.id,
            )
        )
        notify(c.user_id, c.id, f"Complaint {c.complaint_code} assigned to {dept.name}.")
        db.session.commit()
        return jsonify({"complaint": c.to_dict(include_history=True)})

    @app.route("/api/complaints/<int:cid>/status", methods=["PUT"])
    @jwt_required()
    def update_complaint_status(cid):
        user = current_user()
        if user.role not in ("authority", "admin"):
            return jsonify({"error": "Forbidden"}), 403
        c = db.session.get(Complaint, cid)
        if not c:
            return jsonify({"error": "Complaint not found"}), 404

        status = request.form.get("status") or (request.get_json(silent=True) or {}).get("status")
        notes = request.form.get("notes") or (request.get_json(silent=True) or {}).get("notes", "")
        if not status:
            return jsonify({"error": "Status is required"}), 400

        img = request.files.get("image")
        if img and img.filename:
            fname = f"res_{uuid.uuid4().hex}_{secure_filename(img.filename)}"
            img.save(os.path.join(app.config["UPLOAD_FOLDER"], fname))
            c.resolution_image = f"/uploads/{fname}"

        c.status = status
        if status == "Resolved":
            c.resolved_at = datetime.now(timezone.utc)

        db.session.add(StatusHistory(complaint_id=c.id, status=status, notes=notes, updated_by=user.id))
        notify(c.user_id, c.id, f"Complaint {c.complaint_code} status updated to {status}.")
        db.session.commit()
        return jsonify({"complaint": c.to_dict(include_history=True)})

    @app.route("/api/complaints/<int:cid>/feedback", methods=["POST"])
    @jwt_required()
    def submit_feedback(cid):
        user = current_user()
        c = db.session.get(Complaint, cid)
        if not c:
            return jsonify({"error": "Complaint not found"}), 404
        if c.user_id != user.id:
            return jsonify({"error": "Only the reporter can submit feedback"}), 403
        if Feedback.query.filter_by(complaint_id=cid).first():
            return jsonify({"error": "Feedback already submitted"}), 409

        data = request.get_json() or {}
        rating = int(data.get("rating", 5))
        comment = (data.get("comment") or "").strip()
        fb = Feedback(complaint_id=cid, user_id=user.id, rating=rating, comment=comment)
        db.session.add(fb)
        db.session.commit()
        return jsonify({"feedback": fb.to_dict()}), 201

    # ---------------- NOTIFICATIONS ----------------
    @app.route("/api/notifications", methods=["GET"])
    @jwt_required()
    def list_notifications():
        user = current_user()
        items = Notification.query.filter_by(user_id=user.id).order_by(Notification.created_at.desc()).all()
        return jsonify({"notifications": [n.to_dict() for n in items]})

    @app.route("/api/notifications/<int:nid>/read", methods=["PUT"])
    @jwt_required()
    def mark_notification_read(nid):
        user = current_user()
        n = db.session.get(Notification, nid)
        if not n or n.user_id != user.id:
            return jsonify({"error": "Not found"}), 404
        n.is_read = True
        db.session.commit()
        return jsonify({"notification": n.to_dict()})

    @app.route("/api/notifications/read-all", methods=["PUT"])
    @jwt_required()
    def mark_all_notifications_read():
        user = current_user()
        Notification.query.filter_by(user_id=user.id, is_read=False).update({"is_read": True})
        db.session.commit()
        return jsonify({"ok": True})

    # ---------------- DEPARTMENTS & ADMIN ----------------
    @app.route("/api/departments", methods=["GET", "POST"])
    def departments_route():
        if request.method == "GET":
            return jsonify({"departments": [d.to_dict() for d in Department.query.all()]})

        # POST requires admin
        from flask_jwt_extended import verify_jwt_in_request
        verify_jwt_in_request()
        user = current_user()
        if user.role != "admin":
            return jsonify({"error": "Forbidden"}), 403
        data = request.get_json() or {}
        name = (data.get("name") or "").strip()
        if not name:
            return jsonify({"error": "Department name required"}), 400
        d = Department(name=name, description=data.get("description", ""))
        db.session.add(d)
        db.session.commit()
        return jsonify({"department": d.to_dict()}), 201

    @app.route("/api/departments/<int:did>", methods=["DELETE"])
    @jwt_required()
    def delete_department(did):
        user = current_user()
        if user.role != "admin":
            return jsonify({"error": "Forbidden"}), 403
        d = db.session.get(Department, did)
        if not d:
            return jsonify({"error": "Not found"}), 404
        db.session.delete(d)
        db.session.commit()
        return jsonify({"ok": True})

    @app.route("/api/admin/users", methods=["GET"])
    @jwt_required()
    def admin_users():
        user = current_user()
        if user.role != "admin":
            return jsonify({"error": "Forbidden"}), 403
        return jsonify({"users": [u.to_dict() for u in User.query.all()]})

    @app.route("/api/admin/users/<int:uid>/role", methods=["PUT"])
    @jwt_required()
    def admin_update_role(uid):
        user = current_user()
        if user.role != "admin":
            return jsonify({"error": "Forbidden"}), 403
        target = db.session.get(User, uid)
        if not target:
            return jsonify({"error": "User not found"}), 404
        role = (request.get_json() or {}).get("role")
        if role not in ("citizen", "authority", "admin"):
            return jsonify({"error": "Invalid role"}), 400
        target.role = role
        db.session.commit()
        return jsonify({"user": target.to_dict()})

    @app.route("/api/admin/analytics", methods=["GET"])
    @jwt_required()
    def admin_analytics():
        user = current_user()
        if user.role != "admin":
            return jsonify({"error": "Forbidden"}), 403

        all_complaints = Complaint.query.all()
        total_citizens = User.query.filter_by(role="citizen").count()
        total_complaints = len(all_complaints)
        pending = sum(1 for c in all_complaints if c.status in ("Submitted", "Under Review"))
        resolved_list = [c for c in all_complaints if c.status == "Resolved"]

        avg_hours = 0.0
        if resolved_list:
            diffs = [
                (c.resolved_at - c.created_at).total_seconds() / 3600.0
                for c in resolved_list
                if c.resolved_at and c.created_at
            ]
            if diffs:
                avg_hours = round(sum(diffs) / len(diffs), 1)

        cat_counts = {}
        dept_counts = {}
        month_counts = {}
        for c in all_complaints:
            cat_counts[c.category] = cat_counts.get(c.category, 0) + 1
            dname = c.department.name if c.department else "Unassigned"
            dept_counts[dname] = dept_counts.get(dname, 0) + 1
            m = c.created_at.strftime("%Y-%m") if c.created_at else "Unknown"
            month_counts[m] = month_counts.get(m, 0) + 1

        return jsonify(
            {
                "summary": {
                    "total_citizens": total_citizens,
                    "total_complaints": total_complaints,
                    "pending_complaints": pending,
                    "resolved_complaints": len(resolved_list),
                    "avg_resolution_hours": avg_hours,
                },
                "by_category": [{"name": k, "count": v} for k, v in cat_counts.items()],
                "by_department": [{"name": k, "count": v} for k, v in dept_counts.items()],
                "monthly_trends": [{"month": k, "count": v} for k, v in sorted(month_counts.items())],
            }
        )

    return app
