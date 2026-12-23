import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import SidebarLayout from '../components/SidebarLayout';
import { complaintsAPI } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { MapPin, Calendar, Building2, CheckCircle2, Star } from 'lucide-react';

const TIMELINE_STEPS = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'];

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const load = () => {
    setLoading(true);
    complaintsAPI
      .get(id)
      .then((res) => setComplaint(res.data.complaint))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      await complaintsAPI.submitFeedback(id, { rating, comment });
      setFeedbackMsg('Thank you for your feedback!');
      load();
    } catch (err) {
      setFeedbackMsg(err.response?.data?.error || 'Could not submit feedback');
    }
  };

  const body = loading ? (
    <div className="p-8 text-center text-civic-subtext">Loading complaint details...</div>
  ) : !complaint ? (
    <div className="p-8 text-center text-civic-subtext">Complaint not found.</div>
  ) : (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-lavender-700">{complaint.complaint_code}</span>
            <h2 className="text-2xl font-bold text-civic-text mt-1">{complaint.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>
        </div>

        <p className="text-sm text-civic-subtext leading-relaxed">{complaint.description}</p>

        <div className="grid sm:grid-cols-3 gap-4 pt-2 text-xs text-civic-subtext">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-lavender-600" />
            <span>{complaint.address}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-lavender-600" />
            <span>{new Date(complaint.created_at).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-lavender-600" />
            <span>{complaint.department_name || 'Pending Assignment'}</span>
          </div>
        </div>

        {complaint.images && complaint.images.length > 0 && (
          <div className="pt-4">
            <h4 className="text-sm font-semibold text-civic-text mb-2">Uploaded Photographs</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {complaint.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`Issue ${idx + 1}`}
                  className="w-full h-32 object-cover rounded-xl border border-lavender-100"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Visual Timeline */}
      <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card space-y-4">
        <h3 className="font-semibold text-civic-text">Resolution Progress</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {TIMELINE_STEPS.map((step, idx) => {
            const currentIdx = TIMELINE_STEPS.indexOf(complaint.status);
            const completed = complaint.status === 'Resolved' ? true : idx <= currentIdx;
            return (
              <div
                key={step}
                className={`p-3 rounded-xl border text-center ${
                  completed
                    ? 'bg-lavender-50 border-lavender-300 text-lavender-800'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <CheckCircle2 className={`w-5 h-5 mx-auto mb-1 ${completed ? 'text-lavender-600' : 'text-slate-300'}`} />
                <p className="text-xs font-semibold">{step}</p>
              </div>
            );
          })}
        </div>

        {complaint.status_history && complaint.status_history.length > 0 && (
          <div className="pt-4 space-y-3 border-t border-lavender-100">
            <h4 className="text-sm font-semibold text-civic-text">Status History</h4>
            {complaint.status_history.map((h) => (
              <div key={h.id} className="flex items-start justify-between text-xs bg-civic-bg p-3 rounded-xl">
                <div>
                  <span className="font-semibold text-lavender-700">{h.status}</span>
                  {h.notes && <p className="text-civic-subtext mt-0.5">{h.notes}</p>}
                </div>
                <span className="text-civic-subtext">{new Date(h.created_at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Citizen Feedback */}
      {complaint.status === 'Resolved' && user?.role === 'citizen' && !complaint.feedback && (
        <form onSubmit={handleFeedback} className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card space-y-4">
          <h3 className="font-semibold text-civic-text flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500" /> Rate Resolution
          </h3>
          {feedbackMsg && <p className="text-sm text-emerald-700">{feedbackMsg}</p>}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${
                  rating >= n ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-white border-lavender-200'
                }`}
              >
                {n} ★
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your feedback on the resolution..."
            className="w-full px-4 py-2 rounded-xl border border-lavender-200 text-sm"
          />
          <button type="submit" className="px-5 py-2 rounded-xl bg-lavender-600 text-white text-sm font-semibold">
            Submit Feedback
          </button>
        </form>
      )}
    </div>
  );

  if (user) {
    return (
      <SidebarLayout title="Complaint Tracking" subtitle="Detailed status and timeline">
        {body}
      </SidebarLayout>
    );
  }

  return (
    <div className="min-h-screen bg-civic-bg p-6 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-4">
        <Link to="/explore" className="text-sm font-semibold text-lavender-700 hover:underline">
          &larr; Back to Explore Issues
        </Link>
      </div>
      {body}
    </div>
  );
}
