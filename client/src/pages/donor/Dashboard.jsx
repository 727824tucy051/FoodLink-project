import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle2, Scale, Plus } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/Feedback';
import { format } from 'date-fns';

export default function DonorDashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = async () => {
    setStatus('loading');
    try {
      const [dRes, rRes] = await Promise.all([
        api.get('/donations/mine/list'),
        api.get('/requests', { params: { limit: 5 } }),
      ]);
      setDonations(dRes.data.data);
      setRequests(rRes.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, []);

  if (status === 'loading') return <LoadingSpinner full />;
  if (status === 'error') return <ErrorState onRetry={load} />;

  const active = donations.filter((d) => d.status === 'AVAILABLE').length;
  const completed = donations.filter((d) => d.status === 'COMPLETED').length;
  const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;
  const totalRedistributed = donations
    .filter((d) => d.status === 'COMPLETED')
    .reduce((sum, d) => sum + (d.originalQuantity - d.quantity), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-brand-950">Welcome back, {user.name.split(' ')[0]}</h1>
          <p className="text-brand-600/80 text-sm mt-1">Here's an overview of your donations.</p>
        </div>
        <Link to="/donor/donations/new" className="btn-primary"><Plus size={16} /> New Donation</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <DashboardCard icon={Package} label="Total donations" value={donations.length} />
        <DashboardCard icon={Scale} label="Active listings" value={active} tint="sky" />
        <DashboardCard icon={Clock} label="Pending requests" value={pendingRequests} tint="amber" />
        <DashboardCard icon={CheckCircle2} label="Completed" value={completed} tint="violet" />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-brand-900">Recent donations</h2>
            <Link to="/donor/donations" className="text-sm text-brand-600 hover:underline">View all</Link>
          </div>
          {donations.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No donations yet"
              description="Publish your first surplus food listing to get started."
              action={<Link to="/donor/donations/new" className="btn-primary">Create donation</Link>}
            />
          ) : (
            <div className="space-y-2">
              {donations.slice(0, 5).map((d) => (
                <Link key={d.id} to={`/donor/donations/${d.id}`} className="card p-4 flex items-center justify-between hover:shadow-soft transition">
                  <div className="min-w-0">
                    <p className="font-medium text-brand-900 truncate">{d.foodName}</p>
                    <p className="text-xs text-brand-500">{d.quantity} {d.quantityUnit?.toLowerCase()} · {d._count?.requests || 0} requests</p>
                  </div>
                  <StatusBadge status={d.status} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-brand-900">Recent requests</h2>
            <Link to="/donor/requests" className="text-sm text-brand-600 hover:underline">View all</Link>
          </div>
          {requests.length === 0 ? (
            <EmptyState icon={Clock} title="No requests yet" description="Requests on your donations will appear here." />
          ) : (
            <div className="space-y-2">
              {requests.slice(0, 5).map((r) => (
                <Link key={r.id} to={`/donor/requests`} className="card p-4 flex items-center justify-between hover:shadow-soft transition">
                  <div className="min-w-0">
                    <p className="font-medium text-brand-900 truncate">{r.donation?.foodName}</p>
                    <p className="text-xs text-brand-500">{r.ngo?.organization || r.ngo?.name} · {format(new Date(r.createdAt), 'MMM d')}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {totalRedistributed > 0 && (
        <div className="card p-5 mt-8 bg-brand-50 border-brand-100 flex items-center gap-3">
          <CheckCircle2 className="text-brand-600" size={20} />
          <p className="text-sm text-brand-800">
            You've helped redistribute <strong>{totalRedistributed}</strong> units of food through completed donations. Thank you!
          </p>
        </div>
      )}
    </div>
  );
}
