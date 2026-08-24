import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/Feedback';

const TABS = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'READY_FOR_PICKUP', label: 'Ready' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function NgoRequests() {
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('');
  const [status, setStatus] = useState('loading');

  const load = async () => {
    setStatus('loading');
    try {
      const params = tab ? { status: tab } : {};
      const res = await api.get('/requests', { params });
      setRequests(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [tab]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-1">My Requests</h1>
      <p className="text-brand-600/80 text-sm mb-6">Track the status of food requests you've submitted.</p>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t.value} onClick={() => setTab(t.value)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition ${
              tab === t.value ? 'bg-brand-600 text-white' : 'bg-white text-brand-700 border border-brand-200 hover:bg-brand-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && requests.length === 0 && (
        <EmptyState icon={ClipboardList} title="No requests found" description="Requests you submit on available donations will show up here." />
      )}
      {status === 'ready' && requests.length > 0 && (
        <div className="space-y-3">
          {requests.map((r) => (
            <Link key={r.id} to={`/ngo/requests/${r.id}`} className="card p-4 flex items-center justify-between gap-4 hover:shadow-soft transition">
              <div className="min-w-0">
                <p className="font-medium text-brand-900 truncate">{r.donation?.foodName}</p>
                <p className="text-xs text-brand-500 mt-0.5">
                  {r.donation?.donor?.organization || r.donation?.donor?.name} · {r.requestedQuantity} requested · {format(new Date(r.createdAt), 'MMM d, yyyy')}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
