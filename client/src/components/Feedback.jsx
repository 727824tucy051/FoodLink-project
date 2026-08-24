import { Loader2, Inbox, AlertTriangle, X } from 'lucide-react';
import { createPortal } from 'react-dom';

export function LoadingSpinner({ label = 'Loading…', full = false }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-brand-600 ${full ? 'py-24' : 'py-10'}`}>
      <Loader2 className="animate-spin" size={28} />
      <p className="text-sm text-brand-700/80">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-16 h-16 rounded-full bg-brand-50 flex items-center justify-center text-brand-400 mb-4">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-semibold text-brand-900 mb-1">{title}</h3>
      {description && <p className="text-sm text-brand-600/80 max-w-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong. Please try again.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-16 h-16 rounded-full bg-clay-500/10 flex items-center justify-center text-clay-600 mb-4">
        <AlertTriangle size={28} />
      </div>
      <p className="text-sm text-brand-700/90 max-w-sm mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary">
          Try again
        </button>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-950/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizes[size]} card p-6 max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold text-brand-950">{title}</h3>
          <button onClick={onClose} className="text-brand-400 hover:text-brand-700 p-1 rounded-full hover:bg-brand-50" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', danger = false, loading = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-brand-700/90 mb-6">{description}</p>
      <div className="flex justify-end gap-3">
        <button className="btn-secondary" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={loading}>
          {loading ? 'Please wait…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Toast({ toasts }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`card px-4 py-3 text-sm font-medium shadow-soft border-l-4 ${
            t.type === 'error' ? 'border-l-clay-500 text-clay-700' : 'border-l-brand-500 text-brand-800'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
