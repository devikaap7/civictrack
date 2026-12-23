import { useEffect, useState } from 'react';
import SidebarLayout from '../components/SidebarLayout';
import { notificationsAPI } from '../services/api';
import { Bell, CheckCheck } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    notificationsAPI
      .list()
      .then((res) => setNotifications(res.data.notifications || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await notificationsAPI.markAllRead();
    load();
  };

  return (
    <SidebarLayout title="Notifications" subtitle="Stay updated on your complaint progress">
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            onClick={markAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-lavender-200 text-xs font-semibold text-lavender-700 hover:bg-lavender-50"
          >
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-lavender-100 shadow-card divide-y divide-lavender-100">
          {loading ? (
            <div className="p-8 text-center text-sm text-civic-subtext">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-civic-subtext">No notifications yet.</div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 ${n.is_read ? 'opacity-70' : 'bg-lavender-50/40'}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-lavender-100 text-lavender-700 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-civic-text">{n.message}</p>
                    <p className="text-xs text-civic-subtext mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                </div>
                {!n.is_read && (
                  <button
                    onClick={async () => {
                      await notificationsAPI.markRead(n.id);
                      load();
                    }}
                    className="text-xs font-semibold text-lavender-700 hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
