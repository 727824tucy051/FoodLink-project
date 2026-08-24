import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { MapPin, Clock, Scale, Trash2, Users, Check, X as XIcon, PackageCheck } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, ErrorState, ConfirmDialog, EmptyState } from '../../components/Feedback';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=60';

export default function DonorDonationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [donation, setDonation] = useState(null);
  const [status, setStatus] = useState('loading');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [actingId, setActingId] = useState(null);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.get(`/donations/${id}`);
      setDonation(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, [id]);

  const act = async (requestId, nextStatus) => {
    setActingId(requestId);
    try {
      await api.put(`/requests/${requestId}/status`, { status: nextStatus });
      toast.success(`Request marked as ${nextStatus.replace('_', ' ').toLowerCase()}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActingId(null);
    }
  };

  const cancelDonation = async () => {
    try {
      const res = await api.delete(`/donations/${id}`);
      toast.success(res.data.message);
      navigate('/donor/donations');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (status === 'loading') return <LoadingSpinner full />;
  if (status === 'error' || !donation) return <ErrorState onRetry={load} />;

  const canCancel = !['COMPLETED', 'CANCELLED'].includes(donation.status);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/donor/donations" className="text-sm text-brand-600 hover:underline mb-4 inline-block">← Back to my donations</Link>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <img
            src={donation.imageUrl || FALLBACK_IMG}
            alt={donation.foodName}
            className="w-full h-64 object-cover rounded-2xl mb-5"
            onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
          />
          <div className="flex items-start justify-between gap-3 mb-2">
            <h1 className="text-2xl font-semibold text-brand-950">{donation.foodName}</h1>
            <StatusBadge status={donation.status} />
          </div>
          <p className="text-brand-500 text-sm mb-4">{donation.category?.name}</p>
          {donation.description && <p className="text-brand-700/90 mb-6">{donation.description}</p>}

          <div className="grid sm:grid-cols-2 gap-4 text-sm mb-6">
            <div className="flex items-center gap-2 text-brand-700"><Scale size={16} className="text-brand-400" /> {donation.quantity} / {donation.originalQuantity} {donation.quantityUnit?.toLowerCase()}</div>
            <div className="flex items-center gap-2 text-brand-700"><MapPin size={16} className="text-brand-400" /> {donation.pickupAddress}, {donation.city}</div>
            <div className="flex items-center gap-2 text-brand-700"><Clock size={16} className="text-brand-400" /> Pickup {format(new Date(donation.pickupStart), 'MMM d, h:mm a')} – {format(new Date(donation.pickupEnd), 'h:mm a')}</div>
            <div className="flex items-center gap-2 text-brand-700"><Clock size={16} className="text-brand-400" /> Expires {format(new Date(donation.expiresAt), 'MMM d, h:mm a')}</div>
          </div>

          {donation.notes && (
            <div className="rounded-xl bg-brand-50 p-4 text-sm text-brand-700 mb-6">{donation.notes}</div>
          )}

          {canCancel && (
            <button onClick={() => setConfirmCancel(true)} className="btn-danger">
              <Trash2 size={15} /> Cancel donation
            </button>
          )}
        </div>

        <div>
          <h2 className="font-semibold text-brand-900 mb-3 flex items-center gap-2">
            <Users size={17} /> Requests ({donation.requests?.length || 0})
          </h2>
          {(!donation.requests || donation.requests.length === 0) ? (
            <EmptyState icon={Users} title="No requests yet" description="Requests from NGOs will appear here." />
          ) : (
            <div className="space-y-3">
              {donation.requests.map((r) => (
                <div key={r.id} className="card p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-medium text-brand-900 text-sm">{r.ngo?.organization || r.ngo?.name}</p>
                      <p className="text-xs text-brand-500">{r.requestedQuantity} {donation.quantityUnit?.toLowerCase()} · {r.beneficiaries} beneficiaries</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  {r.purpose && <p className="text-xs text-brand-600/90 mb-3">"{r.purpose}"</p>}
                  <div className="flex flex-wrap gap-2">
                    {r.status === 'PENDING' && (
                      <>
                        <button disabled={actingId === r.id} onClick={() => act(r.id, 'APPROVED')} className="btn-primary !text-xs !px-3 !py-1.5"><Check size={13} /> Approve</button>
                        <button disabled={actingId === r.id} onClick={() => act(r.id, 'REJECTED')} className="btn-secondary !text-xs !px-3 !py-1.5"><XIcon size={13} /> Reject</button>
                      </>
                    )}
                    {r.status === 'APPROVED' && (
                      <button disabled={actingId === r.id} onClick={() => act(r.id, 'READY_FOR_PICKUP')} className="btn-primary !text-xs !px-3 !py-1.5"><PackageCheck size={13} /> Mark ready for pickup</button>
                    )}
                    {r.status === 'READY_FOR_PICKUP' && (
                      <button disabled={actingId === r.id} onClick={() => act(r.id, 'COMPLETED')} className="btn-primary !text-xs !px-3 !py-1.5"><Check size={13} /> Confirm pickup</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={cancelDonation}
        title="Cancel this donation?"
        description="If this donation has existing requests, it will be archived rather than permanently deleted, to preserve historical records."
        confirmLabel="Cancel donation"
        danger
      />
    </div>
  );
}
