import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarLayout from '../components/SidebarLayout';
import { complaintsAPI } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { Search, PlusCircle } from 'lucide-react';

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    complaintsAPI
      .list({ mine: 'true', search, status: statusFilter })
      .then((res) => setComplaints(res.data.complaints || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  return (
    <SidebarLayout title="My Complaints" subtitle="View and track all issues you have reported">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="flex flex-1 gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-civic-subtext absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, ID, or address..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-lavender-200 text-sm focus:outline-none focus:ring-2 focus:ring-lavender-400"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white border border-lavender-200 text-sm focus:outline-none focus:ring-2 focus:ring-lavender-400"
            >
              <option value="">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-lavender-600 text-white text-sm font-semibold hover:bg-lavender-700"
          >
            <PlusCircle className="w-4 h-4" /> New Report
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-lavender-100 shadow-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-civic-subtext">Loading complaints...</div>
          ) : complaints.length === 0 ? (
            <div className="p-8 text-center text-sm text-civic-subtext">No complaints found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-lavender-50 text-civic-subtext text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5">ID</th>
                    <th className="px-6 py-3.5">Title</th>
                    <th className="px-6 py-3.5">Category</th>
                    <th className="px-6 py-3.5">Priority</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-lavender-100">
                  {complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-lavender-50/40">
                      <td className="px-6 py-4 font-semibold text-lavender-700">
                        <Link to={`/complaints/${c.id}`} className="hover:underline">
                          {c.complaint_code}
                        </Link>
                      </td>
                      <td className="px-6 py-4 font-medium text-civic-text">{c.title}</td>
                      <td className="px-6 py-4 text-civic-subtext">{c.category}</td>
                      <td className="px-6 py-4"><PriorityBadge priority={c.priority} /></td>
                      <td className="px-6 py-4"><StatusBadge status={c.status} /></td>
                      <td className="px-6 py-4 text-civic-subtext">
                        {new Date(c.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
