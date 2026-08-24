import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Leaf, HandHeart, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../../services/api';

const roleHome = { DONOR: '/donor/dashboard', NGO: '/ngo/dashboard' };

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = params.get('role') === 'NGO' ? 'NGO' : 'DONOR';
  const [form, setForm] = useState({
    role: initialRole, name: '', email: '', password: '', phone: '', organization: '', address: '', city: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created. Welcome to FoodLink!');
      navigate(roleHome[user.role], { replace: true });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (fieldErrors) setErrors(fieldErrors);
      setFormError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white">
              <Leaf size={20} />
            </div>
          </Link>
          <h1 className="text-2xl font-semibold text-brand-950">Create your account</h1>
          <p className="text-brand-600/80 text-sm mt-1">
            Join FoodLink as a {form.role === 'DONOR' ? 'food donor' : 'recipient NGO'}
          </p>
        </div>

        <form onSubmit={submit} className="card p-6">
          {formError && <div className="mb-4 rounded-lg bg-clay-500/10 text-clay-700 text-sm px-3 py-2">{formError}</div>}

          <div className="mb-5">
            <label className="label">I am registering as</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button" onClick={() => setForm({ ...form, role: 'DONOR' })}
                className={`p-3.5 rounded-xl border-2 text-left transition ${form.role === 'DONOR' ? 'border-brand-500 bg-brand-50' : 'border-brand-100 hover:border-brand-200'}`}
              >
                <Building2 size={18} className="text-brand-600 mb-1.5" />
                <p className="text-sm font-semibold text-brand-900">Food Donor</p>
                <p className="text-xs text-brand-500">Restaurant, hotel, caterer, event host</p>
              </button>
              <button
                type="button" onClick={() => setForm({ ...form, role: 'NGO' })}
                className={`p-3.5 rounded-xl border-2 text-left transition ${form.role === 'NGO' ? 'border-brand-500 bg-brand-50' : 'border-brand-100 hover:border-brand-200'}`}
              >
                <HandHeart size={18} className="text-brand-600 mb-1.5" />
                <p className="text-sm font-semibold text-brand-900">NGO / Recipient</p>
                <p className="text-xs text-brand-500">Charitable or recipient organization</p>
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-1">
            <div className="mb-4">
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" required className="input" value={form.name} onChange={set('name')} placeholder="Your name" />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
            <div className="mb-4">
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" required className="input" value={form.email} onChange={set('email')} placeholder="you@example.com" />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>
            <div className="mb-4">
              <label className="label" htmlFor="password">Password</label>
              <input id="password" type="password" required className="input" value={form.password} onChange={set('password')} placeholder="At least 6 characters" />
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>
            <div className="mb-4">
              <label className="label" htmlFor="phone">Phone</label>
              <input id="phone" className="input" value={form.phone} onChange={set('phone')} placeholder="98400 12345" />
              {errors.phone && <p className="field-error">{errors.phone}</p>}
            </div>
            <div className="mb-4">
              <label className="label" htmlFor="organization">Organization name</label>
              <input id="organization" className="input" value={form.organization} onChange={set('organization')} placeholder={form.role === 'DONOR' ? 'Restaurant / hotel name' : 'NGO name'} />
            </div>
            <div className="mb-4">
              <label className="label" htmlFor="city">City</label>
              <input id="city" className="input" value={form.city} onChange={set('city')} placeholder="Coimbatore" />
            </div>
            <div className="mb-2 sm:col-span-2">
              <label className="label" htmlFor="address">Address</label>
              <input id="address" className="input" value={form.address} onChange={set('address')} placeholder="Street, area" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-4">
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <p className="text-center text-sm text-brand-600/80 mt-5">
            Already have an account? <Link to="/login" className="text-brand-700 font-semibold hover:underline">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
