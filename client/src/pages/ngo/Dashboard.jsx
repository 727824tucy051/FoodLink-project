import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, CheckCircle2, PackageCheck, ClipboardList } from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import FoodCard from '../../components/FoodCard';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/Feedback';

export default function NgoDashboard() {
  const { user } = useAuth();
  const [available, setAvailable] = useState([]);
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = async () => {
    setStatus('loading');
    try {
      const [dRes, rRes] = await Promise.all([
        api.get('/donations', { params: { limit: 4 } }),
        api.get('/requests', { params: { limit: 5 } }),
      ]);
      setAvailable(dRes.data.data);
      setRequests(rRes.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, []);

  if (status === 'loading') return <LoadingSpinner full />;
  if (status === 'error') return <ErrorState onRetry={load} />;

  const pending = requests.filter((r) => r.status === 'PENDING').length;
  const approved = requests.filter((r) => ['APPROVED', 'READY_FOR_PICKUP'].includes(r.status)).length;
  const completed = requests.filter((r) => r.status === 'COMPLETED').length;
  const foodReceived = requests
    .filter((r) => r.status === 'COMPLETED')
    .reduce((sum, r) => sum + r.requestedQuantity, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-brand-950">Welcome back, {user.name.split(' ')[0]}</h1>
          <p className="text-brand-600/80 text-sm mt-1">Here's what's happening with your requests.</p>
        </div>
        <Link to="/ngo/food" className="btn-primary"><Search size={16} /> Browse Food</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <DashboardCard icon={ClipboardList} label="My requests" value={requests.length} />
        <DashboardCard icon={Clock} label="Pending" value={pending} tint="amber" />
        <DashboardCard icon={PackageCheck} label="Approved" value={approved} tint="sky" />
        <DashboardCard icon={CheckCircle2} label="Completed" value={completed} tint="violet" />
      </div>

      <div className="mb-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-brand-900">Available near you</h2>
          <Link to="/ngo/food" className="text-sm text-brand-600 hover:underline">Browse all</Link>
        </div>
        {available.length === 0 ? (
          <EmptyState icon={Search} title="No food available right now" description="Check back soon — new donations are added regularly." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {available.map((d) => <FoodCard key={d.id} donation={d} />)}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-brand-900">Recent requests</h2>
          <Link to="/ngo/requests" className="text-sm text-brand-600 hover:underline">View all</Link>
        </div>
        {requests.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No requests yet" description="Requests you submit will appear here." />
        ) : (
          <div className="space-y-2">
            {requests.slice(0, 5).map((r) => (
              <Link key={r.id} to={`/ngo/requests/${r.id}`} className="card p-4 flex items-center justify-between hover:shadow-soft transition">
                <div className="min-w-0">
                  <p className="font-medium text-brand-900 truncate">{r.donation?.foodName}</p>
                  <p className="text-xs text-brand-500">{r.donation?.donor?.organization || r.donation?.donor?.name} · {format(new Date(r.createdAt), 'MMM d')}</p>
                </div>
                <StatusBadge status={r.status} />
              </Link>
            ))}
          </div>
        )}
      </div>

      {foodReceived > 0 && (
        <div className="card p-5 mt-8 bg-brand-50 border-brand-100 flex items-center gap-3">
          <CheckCircle2 className="text-brand-600" size={20} />
          <p className="text-sm text-brand-800">
            You've received <strong>{foodReceived}</strong> units of food through completed pickups. Thank you for the work you do!
          </p>
        </div>
      )}
    </div>
  );
}
