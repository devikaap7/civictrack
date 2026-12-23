import { useState } from 'react';
import SidebarLayout from '../components/SidebarLayout';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const res = await authAPI.updateProfile({ name, phone });
      refreshUser(res.data.user);
      setMsg('Profile updated successfully.');
    } catch (err) {
      setMsg(err.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout title="My Profile" subtitle="Manage your CivicTrack account details">
      <div className="max-w-xl bg-white p-6 rounded-2xl border border-lavender-100 shadow-card space-y-5">
        {msg && <div className="p-3 rounded-xl bg-lavender-50 text-lavender-800 text-sm">{msg}</div>}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-100 bg-slate-50 text-sm text-civic-subtext"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-civic-text mb-1">Role</label>
            <input
              type="text"
              disabled
              value={user?.role || ''}
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-100 bg-slate-50 text-sm capitalize text-civic-subtext"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-lavender-600 text-white text-sm font-semibold hover:bg-lavender-700"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </SidebarLayout>
  );
}
