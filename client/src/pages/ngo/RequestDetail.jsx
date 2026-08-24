import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone, Package, CheckCircle2, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, ErrorState, ConfirmDialog } from '../../components/Feedback';

const TIMELINE = ['PENDING', 'APPROVED', 'READY_FOR_PICKUP', 'COMPLETED'];

export default function NgoRequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [request, setRequest] = useState(null);
  const [status, setStatus] = useState('loading');
  const [confirmAction, setConfirmAction] = useState(null);
  const [acting, setActing] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.get(`/requests/${id}`);
      setRequest(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);

  if (status === 'loading') return <LoadingSpinner full />;
  if (status === 'error' || !request) return <ErrorState onRetry={load} message="This request could not be found." />;

  const isTerminal = ['REJECTED', 'COMPLETED', 'CANCELLED'].includes(request.status);
  const isRejectedOrCancelled = ['REJECTED', 'CANCELLED'].includes(request.status);
  const timelineIndex = TIMELINE.indexOf(request.status);

  const performAction = async (nextStatus) => {
    setActing(true);
    try {
      await api.put(`/requests/${id}/status`, { status: nextStatus });
      toast.success(`Request ${nextStatus === 'COMPLETED' ? 'marked as picked up' : 'cancelled'}.`);
      setConfirmAction(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-brand-600 hover:underline mb-6">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="card p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h1 className="text-xl font-semibold text-brand-950">{request.donation?.foodName}</h1>
            <p className="text-sm text-brand-500">Requested on {format(new Date(request.createdAt), 'MMM d, yyyy')}</p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        {!isRejectedOrCancelled && (
          <div className="mb-6">
            <div className="flex items-center">
              {TIMELINE.map((step, i) => (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    i <= timelineIndex ? 'bg-brand-600 text-white' : 'bg-brand-100 text-brand-400'
                  }`}>
                    {i + 1}
                  </div>
                  {i < TIMELINE.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 ${i < timelineIndex ? 'bg-brand-600' : 'bg-brand-100'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[11px] text-brand-500 mt-2">
              {TIMELINE.map((s) => <span key={s} className="text-center flex-1">{s.replace(/_/g, ' ')}</span>)}
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4 text-sm mb-6">
          <div className="flex items-center gap-2 text-brand-700"><Package size={16} className="text-brand-400" /> {request.requestedQuantity} requested for {request.beneficiaries} beneficiaries</div>
          <div className="flex items-center gap-2 text-brand-700"><MapPin size={16} className="text-brand-400" /> {request.donation?.donor?.organization || request.donation?.donor?.name}</div>
          {request.donation?.donor?.phone && (
            <div className="flex items-center gap-2 text-brand-700"><Phone size={16} className="text-brand-400" /> {request.donation.donor.phone}</div>
          )}
        </div>

        {request.purpose && <p className="text-sm text-brand-700/90 mb-2"><strong>Purpose:</strong> {request.purpose}</p>}
        {request.message && <p className="text-sm text-brand-700/90 mb-4"><strong>Message:</strong> {request.message}</p>}

        {!isTerminal && (
          <div className="flex flex-wrap gap-3 pt-4 border-t border-brand-100">
            {request.status === 'READY_FOR_PICKUP' && (
              <button onClick={() => setConfirmAction('COMPLETED')} className="btn-primary">
                <CheckCircle2 size={16} /> Confirm pickup
              </button>
            )}
            {['PENDING', 'APPROVED', 'READY_FOR_PICKUP'].includes(request.status) && (
              <button onClick={() => setConfirmAction('CANCELLED')} className="btn-secondary">
                <XCircle size={16} /> Cancel request
              </button>
            )}
          </div>
        )}
      </div>

      {request.statusHistory?.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-brand-900 mb-4 text-sm">Status history</h3>
          <div className="space-y-3">
            {request.statusHistory.map((h) => (
              <div key={h.id} className="flex items-center justify-between text-sm">
                <span className="text-brand-700">{h.toStatus.replace(/_/g, ' ')}</span>
                <span className="text-brand-400 text-xs">{format(new Date(h.createdAt), 'MMM d, h:mm a')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => performAction(confirmAction)}
        loading={acting}
        danger={confirmAction === 'CANCELLED'}
        title={confirmAction === 'COMPLETED' ? 'Confirm pickup' : 'Cancel request'}
        description={confirmAction === 'COMPLETED'
          ? 'Confirm that you have collected this food. This marks the donation as complete.'
          : 'Are you sure you want to cancel this request? This cannot be undone.'}
        confirmLabel={confirmAction === 'COMPLETED' ? 'Confirm pickup' : 'Cancel request'}
      />
    </div>
  );
}
