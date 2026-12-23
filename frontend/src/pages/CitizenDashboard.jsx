import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarLayout from '../components/SidebarLayout';
import { complaintsAPI } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { FileText, Clock, Loader2, CheckCircle2, PlusCircle, ArrowRight } from 'lucide-react';

export default function CitizenDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complaintsAPI
      .list({ mine: 'true' })
      .then((res) => setComplaints(res.data.complaints || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total = complaints.length;
  const pending = complaints.filter((c) => ['Submitted', 'Under Review'].includes(c.status)).length;
  const inProgress = complaints.filter((c) => ['Assigned', 'In Progress'].includes(c.status)).length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  const cards = [
    { label: 'Total Submitted', value: total, icon: FileText, color: 'bg-lavender-100 text-lavender-700' },
    { label: 'Pending', value: pending, icon: Clock, color: 'bg-amber-100 text-amber-700' },
    { label: 'In Progress', value: inProgress, icon: Loader2, color: 'bg-blue-100 text-blue-700' },
    { label: 'Resolved', value: resolved, icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700' },
  ];

  return (
    <SidebarLayout title="Citizen Dashboard" subtitle="Track your reported civic issues and updates">
      <div className="space-y-8">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-white p-5 rounded-2xl border border-lavender-100 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-civic-subtext">{card.label}</span>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-civic-text">{card.value}</p>
              </div>
            );
          })}
        </div>

        {/* Quick Action */}
        <div className="bg-gradient-to-r from-lavender-600 to-civic-mutedBlue rounded-2xl p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-soft">
          <div>
            <h2 className="text-lg font-bold">Spot a new issue in your area?</h2>
            <p className="text-sm text-lavender-100">Report it with photos and a map pin so authorities can act quickly.</p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-lavender-700 font-semibold text-sm hover:bg-lavender-50 transition-colors shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Report an Issue
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-lavender-100 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-lavender-100 flex items-center justify-between">
            <h3 className="font-semibold text-civic-text">Recent Complaint Activity</h3>
            <Link to="/my-complaints" className="text-xs font-semibold text-lavender-600 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-civic-subtext">Loading your complaints...</div>
          ) : complaints.length === 0 ? (
            <div className="p-8 text-center text-sm text-civic-subtext">
              You haven&apos;t submitted any complaints yet.
            </div>
          ) : (
            <div className="divide-y divide-lavender-100">
              {complaints.slice(0, 5).map((c) => (
                <Link
                  key={c.id}
                  to={`/complaints/${c.id}`}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-lavender-50/50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-lavender-700">{c.complaint_code}</span>
                      <span className="text-xs text-civic-subtext">&bull; {c.category}</span>
                    </div>
                    <p className="font-medium text-civic-text">{c.title}</p>
                    <p className="text-xs text-civic-subtext">{c.address}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
