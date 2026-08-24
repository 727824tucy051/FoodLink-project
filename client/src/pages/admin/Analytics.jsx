import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Leaf, Scale } from 'lucide-react';
import api from '../../services/api';
import DashboardCard from '../../components/DashboardCard';
import { LoadingSpinner, ErrorState } from '../../components/Feedback';

const COLORS = ['#369a5f', '#c96f4a', '#5ab67d', '#e5b567', '#8dd2a5', '#267b4a', '#b25a37'];

export default function AdminAnalytics() {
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-1">Platform Analytics</h1>
      <p className="text-brand-600/80 text-sm mb-8">Deeper insight into redistribution impact and category trends.</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <DashboardCard icon={Scale} label="Total quantity redistributed" value={totals.totalQuantityRedistributed} suffix="units" />
        <DashboardCard icon={Leaf} label="Estimated waste prevented" value={totals.estimatedWastePrevented} suffix="units" tint="violet" />
        <DashboardCard icon={TrendingUp} label="Completed donations" value={totals.completedDonations} tint="sky" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Donations by category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={charts.categoryDistribution} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9d8ab" />
              <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
              <YAxis type="category" dataKey="category" tick={{ fontSize: 11 }} width={110} />
              <Tooltip />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {charts.categoryDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Request status breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={charts.requestStatusBreakdown} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={100} label>
                {charts.requestStatusBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
