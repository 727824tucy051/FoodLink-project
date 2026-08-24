import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Clock, Scale, User, ArrowLeft, Send } from 'lucide-react';
import { format } from 'date-fns';
import api, { getErrorMessage, getFieldErrors } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { Modal } from '../../components/Feedback';
import { LoadingSpinner, ErrorState } from '../../components/Feedback';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=70';

export default function NgoFoodDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [donation, setDonation] = useState(null);
  const [status, setStatus] = useState('loading');
  const [showRequest, setShowRequest] = useState(false);
  const [form, setForm] = useState({ requestedQuantity: '', beneficiaries: '', purpose: '', preferredPickupTime: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);

  if (status === 'loading') return <LoadingSpinner full />;
  if (status === 'error' || !donation) return <ErrorState onRetry={load} message="This donation could not be found." />;

  const isOwnListing = donation.donor?.id === user.id;
  const isExpired = new Date(donation.expiresAt) <= new Date();
  const canRequest = donation.status === 'AVAILABLE' && !isExpired && !isOwnListing;

  const submitRequest = async (e) => {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);
    try {
      await api.post('/requests', {
        donationId: donation.id,
        requestedQuantity: Number(form.requestedQuantity),
        beneficiaries: Number(form.beneficiaries),
        purpose: form.purpose,
        preferredPickupTime: form.preferredPickupTime || undefined,
        message: form.message,
      });
      toast.success('Request submitted successfully.');
      setShowRequest(false);
      navigate('/ngo/requests');
    } catch (err) {
      const fe = getFieldErrors(err);
      if (fe) setErrors(fe);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-brand-600 hover:underline mb-6">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="card overflow-hidden mb-6">
        <img
          src={donation.imageUrl || FALLBACK_IMG} alt={donation.foodName}
          className="w-full h-64 object-cover" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
        />
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <h1 className="text-2xl font-semibold text-brand-950">{donation.foodName}</h1>
              <p className="text-brand-500 text-sm">{donation.category?.name} · {donation.foodType?.replace('_', '-')}</p>
            </div>
            <StatusBadge status={isExpired && donation.status === 'AVAILABLE' ? 'EXPIRED' : donation.status} />
          </div>

          {donation.description && <p className="text-brand-700/90 mb-5">{donation.description}</p>}

          <div className="grid sm:grid-cols-2 gap-4 text-sm mb-6">
            <div className="flex items-center gap-2 text-brand-700"><Scale size={16} className="text-brand-400" /> {donation.quantity} {donation.quantityUnit?.toLowerCase()} available</div>
            <div className="flex items-center gap-2 text-brand-700"><MapPin size={16} className="text-brand-400" /> {donation.pickupAddress}, {donation.city}</div>
            <div className="flex items-center gap-2 text-brand-700"><Clock size={16} className="text-brand-400" /> Pickup: {format(new Date(donation.pickupStart), 'MMM d, h:mm a')} – {format(new Date(donation.pickupEnd), 'h:mm a')}</div>
            <div className="flex items-center gap-2 text-brand-700"><User size={16} className="text-brand-400" /> {donation.donor?.organization || donation.donor?.name}</div>
          </div>

          <div className="text-xs text-brand-500 mb-6">
            Best before {format(new Date(donation.expiresAt), 'MMM d, yyyy · h:mm a')}
            {donation.notes && <span className="block mt-1">Note: {donation.notes}</span>}
          </div>

          {isOwnListing && <p className="text-sm text-brand-500 italic">This is your own organization's listing.</p>}
          {!isOwnListing && !canRequest && donation.status !== 'AVAILABLE' && (
            <p className="text-sm text-brand-500 italic">This donation is no longer available for requests.</p>
          )}
          {canRequest && (
            <button onClick={() => setShowRequest(true)} className="btn-primary">
              <Send size={16} /> Request this donation
            </button>
          )}
        </div>
      </div>

      <Modal open={showRequest} onClose={() => setShowRequest(false)} title="Request this donation" size="md">
        <form onSubmit={submitRequest} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="requestedQuantity">Requested quantity</label>
              <input id="requestedQuantity" type="number" min="0.1" step="0.1" max={donation.quantity} required className="input"
                value={form.requestedQuantity} onChange={(e) => setForm({ ...form, requestedQuantity: e.target.value })} placeholder={`Up to ${donation.quantity}`} />
              {errors.requestedQuantity && <p className="field-error">{errors.requestedQuantity}</p>}
            </div>
            <div>
              <label className="label" htmlFor="beneficiaries">Number of beneficiaries</label>
              <input id="beneficiaries" type="number" min="1" required className="input"
                value={form.beneficiaries} onChange={(e) => setForm({ ...form, beneficiaries: e.target.value })} placeholder="e.g. 40" />
              {errors.beneficiaries && <p className="field-error">{errors.beneficiaries}</p>}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="purpose">Purpose</label>
            <input id="purpose" className="input" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="e.g. Evening meal distribution" />
          </div>
          <div>
            <label className="label" htmlFor="preferredPickupTime">Preferred pickup time</label>
            <input id="preferredPickupTime" type="datetime-local" className="input" value={form.preferredPickupTime} onChange={(e) => setForm({ ...form, preferredPickupTime: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="message">Additional message</label>
            <textarea id="message" rows={3} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Anything the donor should know" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowRequest(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Submitting…' : 'Submit request'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
