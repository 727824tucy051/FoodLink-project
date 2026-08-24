import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/Feedback';
import { REQUEST_STATUSES } from '../../utils/constants';

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [status, setStatus] = useState('loading');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);

  const load = async () => {
    setStatus('loading');
    try {
      const params = { page };
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/admin/requests', { params });
      setRequests(res.data.data);
      setMeta(res.data.meta);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [page, filterStatus]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-1">Requests</h1>
      <p className="text-brand-600/80 text-sm mb-6">Platform-wide view of all food requests.</p>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        <button onClick={() => { setFilterStatus(''); setPage(1); }} className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${filterStatus === '' ? 'bg-brand-600 text-white' : 'bg-white border border-brand-200 text-brand-700 hover:bg-brand-50'}`}>All</button>
        {REQUEST_STATUSES.map((s) => (
          <button key={s} onClick={() => { setFilterStatus(s); setPage(1); }} className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${filterStatus === s ? 'bg-brand-600 text-white' : 'bg-white border border-brand-200 text-brand-700 hover:bg-brand-50'}`}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && requests.length === 0 && <EmptyState icon={ClipboardList} title="No requests found" description="Try a different filter." />}

      {status === 'ready' && requests.length > 0 && (
        <>
          <div className="space-y-3">
            {requests.map((r) => (
              <div key={r.id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-medium text-brand-900 truncate">{r.donation?.foodName}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-xs text-brand-500">
                    {r.ngo?.organization || r.ngo?.name} requested from {r.donation?.donor?.name} · {format(new Date(r.createdAt), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary !px-3 disabled:opacity-40">Previous</button>
              <span className="text-sm text-brand-600 px-2">Page {meta.page} of {meta.totalPages}</span>
              <button disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary !px-3 disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
