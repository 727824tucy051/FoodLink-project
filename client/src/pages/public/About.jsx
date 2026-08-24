import { Leaf, Target, Users2, ShieldCheck } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <span className="badge bg-brand-100 text-brand-700 mb-4"><Leaf size={13} /> About FoodLink</span>
      <h1 className="text-4xl font-semibold text-brand-950 mb-5">Built to make surplus food count.</h1>
      <p className="text-lg text-brand-700/90 leading-relaxed mb-10 max-w-3xl">
        FoodLink is a full-stack platform that connects food donors — restaurants, hotels,
        canteens, and event organizers — with NGOs and recipient organizations who can
        redistribute surplus food to people who need it. What used to be an informal,
        hard-to-coordinate process becomes a structured, trackable digital workflow.
      </p>

      <div className="grid md:grid-cols-3 gap-6 mb-16">
        <div className="card p-6">
          <Target className="text-brand-600 mb-3" size={24} />
          <h3 className="font-semibold text-brand-900 mb-2">Our objective</h3>
          <p className="text-sm text-brand-700/80">
            Reduce avoidable food waste by giving donors and NGOs a transparent, trackable,
            user-friendly way to coordinate surplus food redistribution.
          </p>
        </div>
        <div className="card p-6">
          <Users2 className="text-brand-600 mb-3" size={24} />
          <h3 className="font-semibold text-brand-900 mb-2">Who it's for</h3>
          <p className="text-sm text-brand-700/80">
            Food donors with surplus to give, NGOs looking for reliable food sources, and
            administrators who keep the platform healthy and accountable.
          </p>
        </div>
        <div className="card p-6">
          <ShieldCheck className="text-brand-600 mb-3" size={24} />
          <h3 className="font-semibold text-brand-900 mb-2">Built on trust</h3>
          <p className="text-sm text-brand-700/80">
            Every donation and request moves through a clear status workflow, so both
            sides always know exactly where things stand.
          </p>
        </div>
      </div>

      <div className="card p-8 bg-brand-50 border-brand-100">
        <h2 className="text-xl font-semibold text-brand-950 mb-3">The problem we're solving</h2>
        <p className="text-brand-700/90 leading-relaxed">
          Surplus food from restaurants, hotels, canteens, and events is often wasted
          despite being perfectly usable, while NGOs supporting people in need struggle
          to find consistent, timely food sources. Without a central coordination point,
          matching supply with demand is slow, manual, and unreliable. FoodLink closes
          that gap with real-time listings, structured requests, and full status tracking
          from publish to pickup.
        </p>
      </div>
    </div>
  );
}
