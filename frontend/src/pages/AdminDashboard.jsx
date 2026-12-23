import { useEffect, useState } from 'react';
import SidebarLayout from '../components/SidebarLayout';
import { adminAPI } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Users, FileText, Clock, CheckCircle2 } from 'lucide-react';

const COLORS = ['#7246E3', '#4A6FA5', '#10B981', '#F59E0B', '#F43F5E', '#8B68F0'];

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [newDept, setNewDept] = useState('');

  const loadAll = () => {
    adminAPI.getAnalytics().then((res) => setAnalytics(res.data)).catch(() => {});
    adminAPI.getUsers().then((res) => setUsers(res.data.users || [])).catch(() => {});
    adminAPI.getDepartments().then((res) => setDepartments(res.data.departments || [])).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddDept = async (e) => {
    e.preventDefault();
    if (!newDept.trim()) return;
    await adminAPI.createDepartment({ name: newDept });
    setNewDept('');
    loadAll();
  };

  const handleRoleChange = async (userId, role) => {
    await adminAPI.updateUserRole(userId, role);
    loadAll();
  };

  const summary = analytics?.summary || {
    total_citizens: 0,
    total_complaints: 0,
    pending_complaints: 0,
    resolved_complaints: 0,
    avg_resolution_hours: 0,
  };

  return (
    <SidebarLayout title="Admin Analytics" subtitle="Platform-wide metrics, trends, and user management">
      <div className="space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Citizens', value: summary.total_citizens, icon: Users },
            { label: 'Total Complaints', value: summary.total_complaints, icon: FileText },
            { label: 'Pending', value: summary.pending_complaints, icon: Clock },
            { label: 'Resolved', value: summary.resolved_complaints, icon: CheckCircle2 },
            { label: 'Avg Resolution (hrs)', value: summary.avg_resolution_hours, icon: Clock },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="bg-white p-5 rounded-2xl border border-lavender-100 shadow-card">
                <div className="flex items-center justify-between text-xs text-civic-subtext mb-2">
                  <span>{k.label}</span>
                  <Icon className="w-4 h-4 text-lavender-600" />
                </div>
                <p className="text-2xl font-bold text-civic-text">{k.value}</p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card">
            <h3 className="font-semibold text-civic-text mb-4">Complaints by Category</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.by_category || []}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#7246E3" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card">
            <h3 className="font-semibold text-civic-text mb-4">Monthly Complaint Trends</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics?.monthly_trends || []}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#4A6FA5" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card">
            <h3 className="font-semibold text-civic-text mb-4">Department-wise Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics?.by_department || []} dataKey="count" nameKey="name" outerRadius={90} label>
                    {(analytics?.by_department || []).map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Departments Management */}
          <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card space-y-4">
            <h3 className="font-semibold text-civic-text">Manage Departments</h3>
            <form onSubmit={handleAddDept} className="flex gap-2">
              <input
                type="text"
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                placeholder="New department name..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-lavender-200 text-sm"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-lavender-600 text-white text-sm font-semibold">
                Add
              </button>
            </form>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {departments.map((d) => (
                <div key={d.id} className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-civic-bg text-sm">
                  <span>{d.name}</span>
                  <button
                    onClick={async () => {
                      await adminAPI.deleteDepartment(d.id);
                      loadAll();
                    }}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl border border-lavender-100 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-lavender-100">
            <h3 className="font-semibold text-civic-text">User Management</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-lavender-50 text-civic-subtext text-xs uppercase">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lavender-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-6 py-3.5 font-medium">{u.name}</td>
                    <td className="px-6 py-3.5 text-civic-subtext">{u.email}</td>
                    <td className="px-6 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="px-3 py-1 rounded-lg border border-lavender-200 text-xs bg-white"
                      >
                        <option value="citizen">citizen</option>
                        <option value="authority">authority</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
