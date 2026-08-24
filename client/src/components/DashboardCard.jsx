export default function DashboardCard({ icon: Icon, label, value, tint = 'brand', suffix }) {
  const tints = {
    brand: 'bg-brand-50 text-brand-600',
    clay: 'bg-clay-500/10 text-clay-600',
    amber: 'bg-amber-100 text-amber-700',
    sky: 'bg-sky-100 text-sky-700',
    violet: 'bg-violet-100 text-violet-700',
  };
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tints[tint]}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-brand-950 leading-tight">
          {value}
          {suffix && <span className="text-sm font-medium text-brand-500 ml-1">{suffix}</span>}
        </p>
        <p className="text-sm text-brand-600/80 truncate">{label}</p>
      </div>
    </div>
  );
}
