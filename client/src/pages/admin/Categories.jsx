import { useEffect, useState } from 'react';
import { Plus, Trash2, Tag } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner, EmptyState, ErrorState, ConfirmDialog } from '../../components/Feedback';

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading');
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      await api.post('/admin/categories', { name: name.trim() });
      toast.success('Category created.');
      setName('');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/categories/${confirmTarget.id}`);
      toast.success('Category deleted.');
      setConfirmTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-1">Food Categories</h1>
      <p className="text-brand-600/80 text-sm mb-6">Manage the categories donors choose from when listing food.</p>

      <form onSubmit={handleCreate} className="card p-4 flex gap-3 mb-6">
        <input className="input flex-1" placeholder="e.g. Frozen Meals" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" disabled={creating} className="btn-primary shrink-0"><Plus size={16} /> Add</button>
      </form>

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && categories.length === 0 && <EmptyState icon={Tag} title="No categories yet" description="Add your first category above." />}
      {status === 'ready' && categories.length > 0 && (
        <div className="card divide-y divide-brand-100">
          {categories.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between">
              <span className="text-brand-900 font-medium">{c.name}</span>
              <button onClick={() => setConfirmTarget(c)} className="text-clay-500 hover:text-clay-600 p-1.5 rounded-lg hover:bg-clay-500/10" aria-label={`Delete ${c.name}`}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        danger
        title="Delete category"
        description={`Delete "${confirmTarget?.name}"? This only works if no donations currently use this category.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
