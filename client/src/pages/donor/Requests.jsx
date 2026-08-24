import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Inbox, Check, X as XIcon, PackageCheck } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/Feedback';
import { REQUEST_STATUSES } from '../../utils/constants';

export default function DonorRequests() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('loading');
  const [filter, setFilter] = useState('ALL');
  const [actingId, setActingId] = useState(null);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.get('/requests');
      setRequests(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (id, nextStatus) => {
    setActingId(id);
    try {
      await api.put(`/requests/${id}/status`, { status: nextStatus });
      toast.success(`Request marked as ${nextStatus.replace('_', ' ').toLowerCase()}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActingId(null);
    }
  };

  const filtered = filter === 'ALL' ? requests : requests.filter((r) => r.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-6">Requests on My Donations</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setFilter('ALL')} className={`px-3.5 py-1.5 rounded-full text-sm font-medium ${filter === 'ALL' ? 'bg-brand-600 text-white' : 'bg-white border border-brand-200 text-brand-700 hover:bg-brand-50'}`}>All</button>
        {REQUEST_STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`px-3.5 py-1.5 rounded-full text-sm font-medium ${filter === s ? 'bg-brand-600 text-white' : 'bg-white border border-brand-200 text-brand-700 hover:bg-brand-50'}`}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && filtered.length === 0 && (
        <EmptyState icon={Inbox} title="No requests found" description="Requests from NGOs on your donations will show up here." />
      )}
      {status === 'ready' && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Link to={`/donor/donations/${r.donation?.id}`} className="font-medium text-brand-900 hover:underline truncate">{r.donation?.foodName}</Link>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-xs text-brand-500">
                  {r.ngo?.organization || r.ngo?.name} · {r.requestedQuantity} requested · {r.beneficiaries} beneficiaries · {format(new Date(r.createdAt), 'MMM d, yyyy')}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {r.status === 'PENDING' && (
                  <>
                    <button disabled={actingId === r.id} onClick={() => act(r.id, 'APPROVED')} className="btn-primary !text-xs !px-3 !py-1.5"><Check size={13} /> Approve</button>
                    <button disabled={actingId === r.id} onClick={() => act(r.id, 'REJECTED')} className="btn-secondary !text-xs !px-3 !py-1.5"><XIcon size={13} /> Reject</button>
                  </>
                )}
                {r.status === 'APPROVED' && (
                  <button disabled={actingId === r.id} onClick={() => act(r.id, 'READY_FOR_PICKUP')} className="btn-primary !text-xs !px-3 !py-1.5"><PackageCheck size={13} /> Ready for pickup</button>
                )}
                {r.status === 'READY_FOR_PICKUP' && (
                  <button disabled={actingId === r.id} onClick={() => act(r.id, 'COMPLETED')} className="btn-primary !text-xs !px-3 !py-1.5"><Check size={13} /> Confirm pickup</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
