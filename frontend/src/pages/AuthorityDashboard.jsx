import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarLayout from '../components/SidebarLayout';
import { complaintsAPI, adminAPI } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { Search, ShieldCheck } from 'lucide-react';

export default function AuthorityDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('Under Review');
  const [deptId, setDeptId] = useState('');
  const [notes, setNotes] = useState('');
  const [resFile, setResFile] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    complaintsAPI
      .list({ search, status: statusFilter, category: categoryFilter })
      .then((res) => setComplaints(res.data.complaints || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [search, statusFilter, categoryFilter]);

  useEffect(() => {
    adminAPI.getDepartments().then((res) => setDepartments(res.data.departments || [])).catch(() => {});
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setMsg('');
    try {
      if (deptId) {
        await complaintsAPI.assign(selected.id, { department_id: Number(deptId) });
      }
      const fd = new FormData();
      fd.append('status', newStatus);
      fd.append('notes', notes);
      if (resFile) fd.append('image', resFile);
      await complaintsAPI.updateStatus(selected.id, fd);
      setMsg('Complaint updated successfully.');
      setSelected(null);
      setNotes('');
      setResFile(null);
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Update failed');
    }
  };

  return (
    <SidebarLayout title="Authority Console" subtitle="Review, assign, and resolve civic complaints">
      <div className="space-y-6">
        {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{msg}</div>}

        <div className="bg-white p-4 rounded-2xl border border-lavender-100 shadow-card flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-civic-subtext absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search complaints..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-lavender-200 text-sm"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-lavender-200 text-sm bg-white"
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

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-lavender-100 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-lavender-50 text-civic-subtext text-xs uppercase">
                  <tr>
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Issue</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-lavender-100">
                  {complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-lavender-50/40">
                      <td className="px-5 py-3.5 font-semibold text-lavender-700">
                        <Link to={`/complaints/${c.id}`} className="hover:underline">{c.complaint_code}</Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-civic-text">{c.title}</p>
                        <p className="text-xs text-civic-subtext">{c.category}</p>
                      </td>
                      <td className="px-5 py-3.5"><PriorityBadge priority={c.priority} /></td>
                      <td className="px-5 py-3.5"><StatusBadge status={c.status} /></td>
                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => {
                            setSelected(c);
                            setNewStatus(c.status);
                            setDeptId(c.department_id || '');
                          }}
                          className="text-xs font-semibold text-lavender-700 hover:underline"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card h-fit">
            <h3 className="font-semibold text-civic-text flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-lavender-600" />
              Update Complaint
            </h3>
            {!selected ? (
              <p className="text-sm text-civic-subtext">Select a complaint from the table to assign a department or update its status.</p>
            ) : (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="p-3 rounded-xl bg-lavender-50 text-xs">
                  <span className="font-bold text-lavender-800">{selected.complaint_code}</span>
                  <p className="text-civic-text font-medium mt-0.5">{selected.title}</p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-civic-text mb-1">Assign Department</label>
                  <select
                    value={deptId}
                    onChange={(e) => setDeptId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-lavender-200 text-sm bg-white"
                  >
                    <option value="">-- Select Department --</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-civic-text mb-1">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-lavender-200 text-sm bg-white"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-civic-text mb-1">Progress Notes</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add inspection or resolution notes..."
                    className="w-full px-3 py-2 rounded-xl border border-lavender-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-civic-text mb-1">Resolution Photo (optional)</label>
                  <input type="file" accept="image/*" onChange={(e) => setResFile(e.target.files?.[0] || null)} className="text-xs" />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-lavender-600 text-white text-sm font-semibold hover:bg-lavender-700"
                >
                  Save Update
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
