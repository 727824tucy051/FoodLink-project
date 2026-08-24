import { Link, useSearchParams, Navigate } from 'react-router-dom';
import { HandHeart, Building2, UserPlus, LogIn, ArrowLeft } from 'lucide-react';

const CONFIG = {
  DONOR: {
    icon: Building2,
    title: 'Donate surplus food',
    subtitle: 'For restaurants, hotels, caterers & event hosts',
    blurb: 'List your surplus food in minutes and get it into the hands of a verified NGO before it goes to waste.',
  },
  NGO: {
    icon: HandHeart,
    title: 'Receive food donations',
    subtitle: 'For NGOs & charitable organizations',
    blurb: 'Browse available donations near you and request what fits the needs of the people you serve.',
  },
};

export default function Join() {
  const [params] = useSearchParams();
  const roleParam = (params.get('role') || '').toUpperCase();

  if (roleParam !== 'DONOR' && roleParam !== 'NGO') {
    return <Navigate to="/" replace />;
  }

  const cfg = CONFIG[roleParam];
  const Icon = cfg.icon;

  return (
    <div className="relative min-h-[80vh] flex items-center justify-center px-4 py-16 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50 to-cream-50" />
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-800 mb-6">
          <ArrowLeft size={15} /> Back to home
        </Link>

        <div className="card p-7 sm:p-8">
          <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mb-5">
            <Icon size={22} />
          </div>
          <h1 className="text-2xl font-semibold text-brand-950 mb-1.5">{cfg.title}</h1>
          <p className="text-sm font-medium text-brand-600 mb-3">{cfg.subtitle}</p>
          <p className="text-brand-700/80 text-sm leading-relaxed mb-7">{cfg.blurb}</p>

          <div className="flex flex-col gap-3">
            <Link to={`/register?role=${roleParam}`} className="btn-primary w-full py-3 text-base justify-between px-5">
              <span className="flex items-center gap-2"><UserPlus size={18} /> I'm new — sign up</span>
              <span aria-hidden>&rarr;</span>
            </Link>
            <Link to="/login" className="btn-secondary w-full py-3 text-base justify-between px-5">
              <span className="flex items-center gap-2"><LogIn size={18} /> I have an account — log in</span>
              <span aria-hidden>&rarr;</span>
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-brand-500 mt-6">
          Not what you're looking for?{' '}
          <Link to={`/join?role=${roleParam === 'DONOR' ? 'NGO' : 'DONOR'}`} className="font-semibold text-brand-700 hover:underline">
            {roleParam === 'DONOR' ? 'Register as an NGO instead' : 'Register as a donor instead'}
          </Link>
        </p>
      </div>
    </div>
  );
}
