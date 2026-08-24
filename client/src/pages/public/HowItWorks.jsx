import { Link } from 'react-router-dom';
import { ClipboardList, Search, HandHeart, Truck, CheckCircle2, Bell } from 'lucide-react';

const donorSteps = [
  { icon: ClipboardList, title: 'List your surplus food', desc: 'Add food type, quantity, preparation time, expiry, and pickup window.' },
  { icon: Bell, title: 'Get notified of requests', desc: 'NGOs browse and request your listing — you get notified instantly.' },
  { icon: HandHeart, title: 'Approve & prepare', desc: 'Review requester details, approve, and mark the food ready for pickup.' },
  { icon: CheckCircle2, title: 'Confirm pickup', desc: 'Confirm collection once the NGO arrives — donation complete.' },
];

const ngoSteps = [
  { icon: Search, title: 'Browse available food', desc: 'Search and filter by category, city, food type, and quantity.' },
  { icon: ClipboardList, title: 'Submit a request', desc: 'Share requested quantity, beneficiary count, and preferred pickup time.' },
  { icon: Truck, title: 'Track approval', desc: 'Watch your request move from pending to approved to ready-for-pickup.' },
  { icon: CheckCircle2, title: 'Collect & confirm', desc: 'Pick up the food and confirm collection in the app.' },
];

function StepList({ title, steps, accent }) {
  return (
    <div className="card p-6">
      <h3 className="font-semibold text-brand-900 mb-6 text-lg">{title}</h3>
      <div className="space-y-6">
        {steps.map((s, i) => (
          <div key={i} className="flex gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
              <s.icon size={18} />
            </div>
            <div>
              <p className="font-medium text-brand-900">{s.title}</p>
              <p className="text-sm text-brand-600/80 mt-0.5">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-semibold text-brand-950 mb-4">How It Works</h1>
        <p className="text-brand-700/80 max-w-xl mx-auto">
          A simple, structured workflow that keeps every donation and request moving —
          and tracked — from start to finish.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-14">
        <StepList title="For Food Donors" steps={donorSteps} accent="bg-brand-100 text-brand-600" />
        <StepList title="For NGOs" steps={ngoSteps} accent="bg-clay-500/10 text-clay-600" />
      </div>

      <div className="card p-8 mb-14">
        <h3 className="font-semibold text-brand-900 mb-4 text-lg">Request status journey</h3>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {['PENDING', 'APPROVED', 'READY FOR PICKUP', 'COMPLETED'].map((s, i, arr) => (
            <span key={s} className="flex items-center gap-2">
              <span className="badge bg-brand-100 text-brand-700">{s}</span>
              {i < arr.length - 1 && <span className="text-brand-300">→</span>}
            </span>
          ))}
        </div>
        <p className="text-sm text-brand-600/80 mt-4">
          A request can be rejected or cancelled along the way, but it can never skip a
          stage — donors approve first, only approved requests become ready for pickup,
          and only ready-for-pickup requests can be completed.
        </p>
      </div>

      <div className="text-center">
        <Link to="/register" className="btn-primary text-base px-6 py-3">Join FoodLink today</Link>
      </div>
    </div>
  );
}
