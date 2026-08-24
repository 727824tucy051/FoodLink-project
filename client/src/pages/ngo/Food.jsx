import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../../services/api';
import FoodCard from '../../components/FoodCard';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/Feedback';
import { FOOD_TYPES, CITIES } from '../../utils/constants';

const SORTS = [
  { value: '', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'expiry', label: 'Nearest expiry' },
  { value: 'quantity', label: 'Highest quantity' },
];

export default function NgoFood() {
  const [categories, setCategories] = useState([]);
  const [donations, setDonations] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [status, setStatus] = useState('loading');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({ search: '', category: '', city: '', foodType: '', sort: '', page: 1 });

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data));
  }, []);

  const load = async () => {
    setStatus('loading');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const res = await api.get('/donations', { params });
      setDonations(res.data.data);
      setMeta(res.data.meta);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [filters]);

  const set = (field) => (e) => setFilters((f) => ({ ...f, [field]: e.target.value, page: 1 }));
  const clearFilters = () => setFilters({ search: '', category: '', city: '', foodType: '', sort: '', page: 1 });
  const hasActiveFilters = filters.category || filters.city || filters.foodType;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-brand-950">Available Food</h1>
        <p className="text-brand-600/80 text-sm mt-1">Browse surplus food listings from donors near you.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-400" />
          <input
            className="input pl-10" placeholder="Search by food name, donor, or city…"
            value={filters.search} onChange={set('search')}
          />
        </div>
        <button onClick={() => setShowFilters((s) => !s)} className={`btn-secondary shrink-0 ${hasActiveFilters ? '!border-brand-500 !text-brand-700' : ''}`}>
          <SlidersHorizontal size={16} /> Filters {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />}
        </button>
        <select className="input sm:w-48 shrink-0" value={filters.sort} onChange={set('sort')}>
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {showFilters && (
        <div className="card p-4 mb-6 grid sm:grid-cols-4 gap-3">
          <div>
            <label className="label !mb-1 text-xs">Category</label>
            <select className="input" value={filters.category} onChange={set('category')}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label !mb-1 text-xs">City</label>
            <input list="ngo-cities" className="input" value={filters.city} onChange={set('city')} placeholder="Any city" />
            <datalist id="ngo-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div>
            <label className="label !mb-1 text-xs">Food type</label>
            <select className="input" value={filters.foodType} onChange={set('foodType')}>
              <option value="">Any type</option>
              {FOOD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={clearFilters} className="btn-ghost w-full"><X size={14} /> Clear filters</button>
          </div>
        </div>
      )}

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && donations.length === 0 && (
        <EmptyState icon={Search} title="No food donations available right now" description="Try adjusting your search or filters, or check back soon." action={hasActiveFilters ? <button onClick={clearFilters} className="btn-secondary">Clear filters</button> : null} />
      )}
      {status === 'ready' && donations.length > 0 && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {donations.map((d) => <FoodCard key={d.id} donation={d} />)}
          </div>
          {meta.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button disabled={meta.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} className="btn-secondary !px-3 disabled:opacity-40">Previous</button>
              <span className="text-sm text-brand-600 px-2">Page {meta.page} of {meta.totalPages}</span>
              <button disabled={meta.page >= meta.totalPages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))} className="btn-secondary !px-3 disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
