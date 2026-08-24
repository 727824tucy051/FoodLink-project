import { useEffect, useState } from 'react';
import { Search, Package, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState, ConfirmDialog } from '../../components/Feedback';
import { DONATION_STATUSES } from '../../utils/constants';

export default function AdminDonations() {
  const toast = useToast();
  const [donations, setDonations] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [status, setStatus] = useState('loading');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [acting, setActing] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const params = { page };
      if (search) params.search = search;
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/admin/donations', { params });
      setDonations(res.data.data);
      setMeta(res.data.meta);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [page, filterStatus]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); load(); };

  const removeListing = async () => {
    if (!confirmTarget) return;
    setActing(true);
    try {
      await api.put(`/admin/donations/${confirmTarget.id}/remove`);
      toast.success('Listing removed from the marketplace.');
      setConfirmTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-1">Food Donations</h1>
      <p className="text-brand-600/80 text-sm mb-6">Monitor listings across the platform and remove inappropriate ones.</p>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-400" />
          <input className="input pl-10" placeholder="Search by food name or city…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-48" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {DONATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button type="submit" className="btn-secondary shrink-0">Search</button>
      </form>

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && donations.length === 0 && <EmptyState icon={Package} title="No donations found" description="Try a different search or filter." />}

      {status === 'ready' && donations.length > 0 && (
        <>
          <div className="space-y-3">
            {donations.map((d) => (
              <div key={d.id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-medium text-brand-900 truncate">{d.foodName}</p>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="text-xs text-brand-500">
                    {d.donor?.organization || d.donor?.name} · {d.category?.name} · {d.quantity} {d.quantityUnit?.toLowerCase()} · {d._count?.requests || 0} requests · {format(new Date(d.createdAt), 'MMM d, yyyy')}
                  </p>
                </div>
                {!['CANCELLED', 'COMPLETED'].includes(d.status) && (
                  <button onClick={() => setConfirmTarget(d)} className="btn-danger !text-xs !px-3 !py-1.5 shrink-0">
                    <Trash2 size={13} /> Remove listing
                  </button>
                )}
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

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={removeListing}
        loading={acting}
        danger
        title="Remove listing"
        description={`Remove "${confirmTarget?.foodName}" from the marketplace? This preserves its history but takes it out of active listings.`}
        confirmLabel="Remove listing"
      />
    </div>
  );
}
