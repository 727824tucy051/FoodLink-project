import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Package, Scale } from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/Feedback';

const FILTERS = ['ALL', 'AVAILABLE', 'UNAVAILABLE', 'EXPIRED', 'COMPLETED', 'CANCELLED'];

export default function DonorDonations() {
  const [donations, setDonations] = useState([]);
  const [status, setStatus] = useState('loading');
  const [filter, setFilter] = useState('ALL');

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.get('/donations/mine/list');
      setDonations(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'ALL' ? donations : donations.filter((d) => d.status === filter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold text-brand-950">My Donations</h1>
        <Link to="/donor/donations/new" className="btn-primary"><Plus size={16} /> New Donation</Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition ${
              filter === f ? 'bg-brand-600 text-white' : 'bg-white border border-brand-200 text-brand-700 hover:bg-brand-50'
            }`}
          >
            {f === 'ALL' ? 'All' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && filtered.length === 0 && (
        <EmptyState
          icon={Package}
          title={donations.length === 0 ? 'No donations yet' : 'No donations match this filter'}
          description={donations.length === 0 ? 'Publish your first surplus food listing to get started.' : 'Try a different status filter.'}
          action={donations.length === 0 ? <Link to="/donor/donations/new" className="btn-primary">Create donation</Link> : null}
        />
      )}
      {status === 'ready' && filtered.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((d) => (
            <Link key={d.id} to={`/donor/donations/${d.id}`} className="card p-5 hover:shadow-soft transition">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-brand-900 leading-snug">{d.foodName}</h3>
                <StatusBadge status={d.status} />
              </div>
              <p className="text-xs text-brand-500 mb-3">{d.category?.name}</p>
              <div className="flex items-center gap-1.5 text-sm text-brand-700/90 mb-1">
                <Scale size={14} className="text-brand-400" /> {d.quantity} / {d.originalQuantity} {d.quantityUnit?.toLowerCase()}
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-brand-100 text-xs text-brand-500">
                <span>{d._count?.requests || 0} requests</span>
                <span>{format(new Date(d.createdAt), 'MMM d, yyyy')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
