import { Link } from 'react-router-dom';
import { ArrowRight, Utensils, HeartHandshake, ShieldCheck, MapPin, Clock, Users, Leaf, TrendingUp, Building2, HandHeart } from 'lucide-react';

const stats = [
  { label: 'Meals redistributed', value: '48,200+', icon: Utensils },
  { label: 'Active donors', value: '310+', icon: HeartHandshake },
  { label: 'Partner NGOs', value: '175+', icon: Users },
  { label: 'Cities covered', value: '12', icon: MapPin },
];

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-20">
          <img
            src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1800&q=70"
            alt="Fresh food ready for donation"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-950/85 via-brand-950/75 to-cream-50" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-24 lg:pt-28 lg:pb-32 text-center">
          <span className="badge bg-white/10 text-brand-100 ring-1 ring-inset ring-white/20 mb-6">
            <Leaf size={13} /> Reducing food waste, together
          </span>
          <h1 className="text-4xl sm:text-6xl font-semibold text-white leading-[1.1] mb-5 max-w-4xl mx-auto">
            Surplus food, <span className="text-brand-300">redirected</span> — not wasted.
          </h1>
          <p className="text-lg text-brand-50/85 mb-12 max-w-2xl mx-auto">
            FoodLink connects restaurants, hotels, caterers, and event halls with NGOs
            who can put surplus food to use — tracked, timed, and trustworthy from
            listing to pickup.
          </p>

          {/* Primary choice: Donate or Receive */}
          <div className="grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto text-left">
            <Link
              to="/join?role=DONOR"
              className="group relative rounded-2xl bg-white/95 backdrop-blur p-6 shadow-soft ring-1 ring-white/40 hover:-translate-y-1 hover:shadow-2xl transition-all duration-200"
            >
              <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mb-4">
                <Building2 size={22} />
              </div>
              <h2 className="text-lg font-semibold text-brand-950 mb-1">I want to Donate</h2>
              <p className="text-sm text-brand-600/90 mb-4">List surplus food and hand it off to a verified NGO.</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                Get started <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              to="/join?role=NGO"
              className="group relative rounded-2xl bg-white/95 backdrop-blur p-6 shadow-soft ring-1 ring-white/40 hover:-translate-y-1 hover:shadow-2xl transition-all duration-200"
            >
              <div className="w-12 h-12 rounded-2xl bg-clay-500/10 text-clay-600 flex items-center justify-center mb-4">
                <HandHeart size={22} />
              </div>
              <h2 className="text-lg font-semibold text-brand-950 mb-1">I want to Receive</h2>
              <p className="text-sm text-brand-600/90 mb-4">Browse available donations and request what you need.</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-clay-600">
                Get started <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link to="/how-it-works" className="text-sm font-medium text-brand-50/90 hover:text-white underline underline-offset-4">
              See how it works
            </Link>
            <span className="text-brand-200/40">•</span>
            <Link to="/login" className="text-sm font-medium text-brand-50/90 hover:text-white underline underline-offset-4">
              Already have an account? Log in
            </Link>
          </div>

          <div className="flex items-center justify-center gap-6 mt-10 text-sm text-brand-50/80 flex-wrap">
            <div className="flex items-center gap-1.5"><ShieldCheck size={16} className="text-brand-300" /> Verified organizations</div>
            <div className="flex items-center gap-1.5"><Clock size={16} className="text-brand-300" /> Real-time tracking</div>
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-8">
        <div className="card p-8">
          <h2 className="text-2xl font-semibold text-brand-950 mb-3">The problem</h2>
          <p className="text-brand-700/90 leading-relaxed">
            Restaurants, hotels, and event caterers routinely have surplus food that
            goes to waste — not for lack of demand, but for lack of a fast, reliable
            way to connect it with organizations who could use it before it spoils.
          </p>
        </div>
        <div className="card p-8 bg-brand-600 text-white">
          <h2 className="text-2xl font-semibold mb-3">The FoodLink solution</h2>
          <p className="text-brand-50/90 leading-relaxed">
            A centralized platform where donors list surplus food in minutes, NGOs
            discover and request what fits their needs, and every handoff — from
            listing to confirmed pickup — is tracked transparently.
          </p>
        </div>
      </section>

      {/* How it works preview */}
      <section className="bg-brand-50/60 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold text-brand-950 mb-3">How FoodLink works</h2>
            <p className="text-brand-700/80 max-w-xl mx-auto">A simple, trackable workflow from listing to pickup.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="card p-6">
              <h3 className="font-semibold text-brand-900 mb-4 flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center font-bold">D</span>
                For Food Donors
              </h3>
              <ol className="space-y-3 text-sm text-brand-700/90">
                {['List surplus food with quantity, type, and pickup window', 'Receive requests from nearby NGOs', 'Approve a request and mark food ready', 'Confirm pickup — donation complete'].map((s, i) => (
                  <li key={i} className="flex gap-3"><span className="text-brand-400 font-medium">{i + 1}.</span>{s}</li>
                ))}
              </ol>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-brand-900 mb-4 flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-clay-500 text-white text-xs flex items-center justify-center font-bold">N</span>
                For NGOs
              </h3>
              <ol className="space-y-3 text-sm text-brand-700/90">
                {['Browse available donations near you', 'Submit a request with beneficiary details', 'Track approval and pickup readiness', 'Confirm collection when you arrive'].map((s, i) => (
                  <li key={i} className="flex gap-3"><span className="text-brand-400 font-medium">{i + 1}.</span>{s}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Impact stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-semibold text-brand-950 mb-3">Our impact so far</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="card p-6 text-center">
              <s.icon className="mx-auto text-brand-500 mb-2" size={24} />
              <p className="text-2xl font-bold text-brand-950">{s.value}</p>
              <p className="text-sm text-brand-600/80">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        <div className="card p-10 sm:p-14 text-center bg-brand-950 text-white">
          <TrendingUp className="mx-auto mb-4 text-brand-300" size={32} />
          <h2 className="text-3xl font-semibold mb-3">Ready to make surplus food count?</h2>
          <p className="text-brand-200/90 mb-8 max-w-xl mx-auto">
            Join FoodLink today, whether you have food to give or a community that needs it.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/join?role=DONOR" className="btn-primary text-base px-6 py-3">Donate food</Link>
            <Link to="/join?role=NGO" className="btn-secondary !bg-white/10 !text-white !border-white/20 hover:!bg-white/20 text-base px-6 py-3">Receive food</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
