import { Link } from 'react-router-dom';
import { MapPin, Clock, Scale, Leaf } from 'lucide-react';
import { format } from 'date-fns';
import StatusBadge from './StatusBadge';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=60';

export default function FoodCard({ donation }) {
  const {
    id, foodName, category, quantity, quantityUnit, foodType, donor, city, pickupStart, pickupEnd, expiresAt, imageUrl, status,
  } = donation;

  return (
    <Link
      to={`/ngo/food/${id}`}
      className="card overflow-hidden group hover:shadow-soft hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
    >
      <div className="relative h-40 overflow-hidden bg-brand-50">
        <img
          src={imageUrl || FALLBACK_IMG}
          alt={foodName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
        />
        <div className="absolute top-3 left-3">
          <StatusBadge status={status} className="shadow" />
        </div>
        {foodType === 'VEGAN' || foodType === 'VEGETARIAN' ? (
          <div className="absolute top-3 right-3 w-6 h-6 rounded bg-white/90 flex items-center justify-center" title={foodType}>
            <Leaf size={13} className="text-brand-600" />
          </div>
        ) : null}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-brand-950 leading-snug line-clamp-2">{foodName}</h3>
        </div>
        <p className="text-xs text-brand-500 font-medium">{category?.name}</p>

        <div className="mt-1 space-y-1.5 text-sm text-brand-700/90">
          <div className="flex items-center gap-1.5">
            <Scale size={14} className="text-brand-400 shrink-0" />
            <span>{quantity} {quantityUnit?.toLowerCase()} available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin size={14} className="text-brand-400 shrink-0" />
            <span className="truncate">{city}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-brand-400 shrink-0" />
            <span className="truncate">
              Pickup {format(new Date(pickupStart), 'MMM d, h:mm a')} – {format(new Date(pickupEnd), 'h:mm a')}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-brand-100">
          <span className="text-xs text-brand-500 truncate">{donor?.organization || donor?.name}</span>
          <span className="text-xs font-semibold text-brand-600 group-hover:underline">View details →</span>
        </div>
      </div>
    </Link>
  );
}
