import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const roleHome = { DONOR: '/donor/dashboard', NGO: '/ngo/dashboard', ADMIN: '/admin/dashboard' };

const DEMO_ACCOUNTS = [
  { label: 'Donor demo', email: 'donor1@foodlink.org' },
  { label: 'NGO demo', email: 'ngo1@foodlink.org' },
  { label: 'Admin demo', email: 'admin@foodlink.org' },
];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`);
      const dest = location.state?.from?.pathname || roleHome[user.role];
      navigate(dest, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: email.startsWith('admin') ? 'Admin@12345' : 'Demo@12345' });

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white">
              <Leaf size={20} />
            </div>
          </Link>
          <h1 className="text-2xl font-semibold text-brand-950">Welcome back</h1>
          <p className="text-brand-600/80 text-sm mt-1">Log in to your FoodLink account</p>
        </div>

        <form onSubmit={submit} className="card p-6">
          {error && <div className="mb-4 rounded-lg bg-clay-500/10 text-clay-700 text-sm px-3 py-2">{error}</div>}

          <div className="mb-4">
            <label className="label" htmlFor="email">Email</label>
            <input
              id="email" type="email" required className="input"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>
          <div className="mb-5">
            <label className="label" htmlFor="password">Password</label>
            <div className="relative">
              <input
                id="password" type={showPw ? 'text' : 'password'} required className="input pr-10"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400" tabIndex={-1}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Logging in…' : 'Log in'}
          </button>

          <p className="text-center text-sm text-brand-600/80 mt-5">
            Don't have an account? <Link to="/register" className="text-brand-700 font-semibold hover:underline">Sign up</Link>
          </p>
        </form>

        <div className="card p-4 mt-4">
          <p className="text-xs font-semibold text-brand-500 mb-2 uppercase tracking-wide">Demo accounts</p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((d) => (
              <button key={d.email} onClick={() => fillDemo(d.email)} type="button" className="text-xs px-3 py-1.5 rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100">
                {d.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-brand-400 mt-2">Click to autofill credentials, then hit Log in.</p>
        </div>
      </div>
    </div>
  );
}
