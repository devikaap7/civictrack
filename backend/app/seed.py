from werkzeug.security import generate_password_hash
from .models import db, User, Department, Complaint, StatusHistory


def seed_initial_data():
    if Department.query.count() == 0:
        depts = [
            "Public Works & Roads",
            "Sanitation & Waste Management",
            "Water Supply & Plumbing",
            "Stormwater & Drainage",
            "Electrical & Street Lighting",
            "Municipal Infrastructure",
        ]
        for name in depts:
            db.session.add(Department(name=name, description=f"Handles {name.lower()} issues"))
        db.session.commit()

    if User.query.count() == 0:
        admin = User(
            name="Admin User",
            email="admin@civictrack.gov",
            phone="9000000001",
            password_hash=generate_password_hash("admin123"),
            role="admin",
        )
        authority = User(
            name="Municipal Officer",
            email="authority@civictrack.gov",
            phone="9000000002",
            password_hash=generate_password_hash("authority123"),
            role="authority",
        )
        citizen = User(
            name="Aarav Sharma",
            email="citizen@civictrack.gov",
            phone="9000000003",
            password_hash=generate_password_hash("citizen123"),
            role="citizen",
        )
        db.session.add_all([admin, authority, citizen])
        db.session.commit()

    if Complaint.query.count() == 0:
        citizen = User.query.filter_by(role="citizen").first()
        roads_dept = Department.query.filter_by(name="Public Works & Roads").first()
        sanitation_dept = Department.query.filter_by(name="Sanitation & Waste Management").first()

        c1 = Complaint(
            complaint_code="CT-2026-0001",
            user_id=citizen.id,
            department_id=roads_dept.id if roads_dept else None,
            title="Deep pothole near Connaught Place Outer Circle",
            description="Large pothole causing traffic slowdown and two-wheeler skids.",
            category="Damaged Roads & Potholes",
            priority="High",
            status="In Progress",
            address="Outer Circle, Connaught Place",
            latitude=28.6315,
            longitude=77.2167,
            images_json="[]",
        )
        c2 = Complaint(
            complaint_code="CT-2026-0002",
            user_id=citizen.id,
            department_id=sanitation_dept.id if sanitation_dept else None,
            title="Overflowing garbage bin near Metro Gate 2",
            description="Waste has not been cleared for 3 days.",
            category="Garbage Accumulation",
            priority="Medium",
            status="Resolved",
            address="Rajiv Chowk Metro Gate 2",
            latitude=28.6328,
            longitude=77.2197,
            images_json="[]",
        )
        db.session.add_all([c1, c2])
        db.session.commit()
        db.session.add(StatusHistory(complaint_id=c1.id, status="Submitted", notes="Complaint submitted by citizen."))
        db.session.add(StatusHistory(complaint_id=c1.id, status="In Progress", notes="Repair crew dispatched."))
        db.session.add(StatusHistory(complaint_id=c2.id, status="Submitted", notes="Complaint submitted by citizen."))
        db.session.add(StatusHistory(complaint_id=c2.id, status="Resolved", notes="Area cleaned and sanitized."))
        db.session.commit()
