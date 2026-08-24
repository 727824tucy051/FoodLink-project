import { useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '../services/api';
import { LoadingSpinner, EmptyState, ErrorState } from '../components/Feedback';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-brand-950">Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <button onClick={markAllRead} className="btn-ghost text-sm">Mark all as read</button>
        )}
      </div>

      {status === 'loading' && <LoadingSpinner label="Loading notifications…" />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && notifications.length === 0 && (
        <EmptyState icon={BellOff} title="No notifications yet" description="You'll see updates about your donations and requests here." />
      )}
      {status === 'ready' && notifications.length > 0 && (
        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.read && markRead(n.id)}
              className={`card p-4 w-full text-left flex items-start gap-3 ${!n.read ? 'border-brand-300 bg-brand-50/50' : ''}`}
            >
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${!n.read ? 'bg-brand-100 text-brand-600' : 'bg-brand-50 text-brand-400'}`}>
                <Bell size={16} />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-brand-900">{n.title}</p>
                <p className="text-sm text-brand-600/90 mt-0.5">{n.message}</p>
                <p className="text-xs text-brand-400 mt-1.5">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
