import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Store, HeartHandshake, Package, Clock, CheckCircle2, Scale, Leaf } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../../services/api';
import DashboardCard from '../../components/DashboardCard';
import { LoadingSpinner, ErrorState } from '../../components/Feedback';

const COLORS = ['#369a5f', '#c96f4a', '#5ab67d', '#e5b567', '#8dd2a5', '#267b4a'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, []);

  if (status === 'loading') return <LoadingSpinner full />;
  if (status === 'error' || !data) return <ErrorState onRetry={load} />;

  const { totals, charts } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-brand-950">Admin Dashboard</h1>
        <p className="text-brand-600/80 text-sm mt-1">Platform-wide overview and analytics.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <DashboardCard icon={Users} label="Total users" value={totals.totalUsers} />
        <DashboardCard icon={Store} label="Donors" value={totals.totalDonors} tint="sky" />
        <DashboardCard icon={HeartHandshake} label="NGOs" value={totals.totalNgos} tint="amber" />
        <DashboardCard icon={Package} label="Total listings" value={totals.totalListings} tint="violet" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <DashboardCard icon={Scale} label="Active listings" value={totals.activeListings} />
        <DashboardCard icon={Clock} label="Pending requests" value={totals.pendingRequests} tint="amber" />
        <DashboardCard icon={CheckCircle2} label="Completed donations" value={totals.completedDonations} tint="sky" />
        <DashboardCard icon={Leaf} label="Waste prevented" value={totals.estimatedWastePrevented} suffix="units" tint="violet" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-5">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Donations over time</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={charts.donationsOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9d8ab" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#369a5f" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Requests over time</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={charts.requestsOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9d8ab" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#c96f4a" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-1">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Food category distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={charts.categoryDistribution} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={80}>
                {charts.categoryDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-5 lg:col-span-1">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Donors vs NGOs</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={charts.donorVsNgo} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {charts.donorVsNgo.map((_, i) => <Cell key={i} fill={[COLORS[0], COLORS[1]][i]} />)}
              </Pie>
              <Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-5 lg:col-span-1">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Completed vs pending requests</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.requestStatusBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9d8ab" />
              <XAxis dataKey="status" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#369a5f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-8">
        <Link to="/admin/users" className="btn-secondary">Manage users</Link>
        <Link to="/admin/donations" className="btn-secondary">Manage donations</Link>
        <Link to="/admin/requests" className="btn-secondary">View requests</Link>
        <Link to="/admin/categories" className="btn-secondary">Manage categories</Link>
      </div>
    </div>
  );
}
