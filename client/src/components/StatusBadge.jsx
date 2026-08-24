const STYLES = {
  // Donation statuses
  AVAILABLE: 'bg-brand-100 text-brand-700',
  UNAVAILABLE: 'bg-amber-100 text-amber-700',
  EXPIRED: 'bg-stone-200 text-stone-600',
  COMPLETED: 'bg-brand-600 text-white',
  CANCELLED: 'bg-stone-200 text-stone-600',
  // Request statuses
  PENDING: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-sky-100 text-sky-700',
  REJECTED: 'bg-red-100 text-red-700',
  READY_FOR_PICKUP: 'bg-violet-100 text-violet-700',
  // Account statuses
  ACTIVE: 'bg-brand-100 text-brand-700',
  DEACTIVATED: 'bg-red-100 text-red-700',
};

const LABELS = {
  READY_FOR_PICKUP: 'Ready for Pickup',
  NON_VEGETARIAN: 'Non-Vegetarian',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STYLES[status] || 'bg-stone-100 text-stone-600';
  const label = LABELS[status] || (status || '').replace(/_/g, ' ');
  return <span className={`badge ${style} ${className}`}>{label}</span>;
}
