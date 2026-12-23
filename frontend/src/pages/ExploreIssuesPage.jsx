import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarLayout from '../components/SidebarLayout';
import ComplaintMap from '../components/ComplaintMap';
import { complaintsAPI } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin } from 'lucide-react';

export default function ExploreIssuesPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    complaintsAPI
      .list({ search, category, status })
      .then((res) => setComplaints(res.data.complaints || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, category, status]);

  const content = (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-lavender-100 shadow-card flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-civic-subtext absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search issues or locations..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-lavender-200 text-sm focus:outline-none focus:ring-2 focus:ring-lavender-400"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-lavender-200 text-sm bg-white"
        >
          <option value="">All Categories</option>
          <option value="Damaged Roads & Potholes">Damaged Roads &amp; Potholes</option>
          <option value="Garbage Accumulation">Garbage Accumulation</option>
          <option value="Water Leakage">Water Leakage</option>
          <option value="Drainage Problems">Drainage Problems</option>
          <option value="Broken Streetlights">Broken Streetlights</option>
          <option value="Public Infrastructure Damage">Public Infrastructure Damage</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-lavender-200 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="Under Review">Under Review</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-civic-subtext">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Pending / Under Review
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-civic-mutedBlue inline-block" /> Assigned / In Progress
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Resolved
        </span>
      </div>

      <ComplaintMap complaints={complaints} height="450px" />

      {/* List */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-8 text-sm text-civic-subtext">Loading issues...</div>
        ) : complaints.length === 0 ? (
          <div className="col-span-full text-center py-8 text-sm text-civic-subtext">No issues match your filters.</div>
        ) : (
          complaints.map((c) => (
            <Link
              key={c.id}
              to={`/complaints/${c.id}`}
              className="bg-white p-5 rounded-2xl border border-lavender-100 shadow-card hover:shadow-soft transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-lavender-700">{c.complaint_code}</span>
                <StatusBadge status={c.status} />
              </div>
              <h3 className="font-semibold text-civic-text line-clamp-1">{c.title}</h3>
              <p className="text-xs text-civic-subtext">{c.category}</p>
              <p className="text-xs text-civic-subtext flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" /> {c.address}
              </p>
            </Link>
          ))
        )}
      </div>
    </div>
  );

  if (user) {
    return (
      <SidebarLayout title="Explore Issues" subtitle="Interactive map of reported civic issues">
        {content}
      </SidebarLayout>
    );
  }

  return (
    <div className="min-h-screen bg-civic-bg">
      <header className="bg-white border-b border-lavender-100 px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-bold text-xl text-civic-text">CivicTrack</Link>
        <div className="flex gap-3">
          <Link to="/login" className="px-4 py-2 rounded-xl text-sm font-medium text-civic-accent hover:bg-lavender-50">
            Sign In
          </Link>
          <Link to="/register" className="px-4 py-2 rounded-xl text-sm font-semibold bg-lavender-600 text-white">
            Get Started
          </Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto p-6 sm:p-8">{content}</main>
    </div>
  );
}
