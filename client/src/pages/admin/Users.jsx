import { useEffect, useState } from 'react';
import { Search, Users as UsersIcon, ShieldOff, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState, ConfirmDialog } from '../../components/Feedback';

const ROLES = ['', 'DONOR', 'NGO', 'ADMIN'];

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [status, setStatus] = useState('loading');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [acting, setActing] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const params = { page };
      if (search) params.search = search;
      if (role) params.role = role;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.data);
      setMeta(res.data.meta);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [page, role]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const toggleStatus = async () => {
    if (!confirmTarget) return;
    setActing(true);
    const nextStatus = confirmTarget.status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';
    try {
      await api.put(`/admin/users/${confirmTarget.id}/status`, { status: nextStatus });
      toast.success(`User ${nextStatus === 'ACTIVE' ? 'activated' : 'deactivated'}.`);
      setConfirmTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-1">Users</h1>
      <p className="text-brand-600/80 text-sm mb-6">Monitor and manage donor, NGO, and admin accounts.</p>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-400" />
          <input className="input pl-10" placeholder="Search by name, email, or organization…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-44" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All roles</option>
          {ROLES.filter(Boolean).map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <button type="submit" className="btn-secondary shrink-0">Search</button>
      </form>

      {status === 'loading' && <LoadingSpinner />}
      {status === 'error' && <ErrorState onRetry={load} />}
      {status === 'ready' && users.length === 0 && <EmptyState icon={UsersIcon} title="No users found" description="Try a different search or filter." />}

      {status === 'ready' && users.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden md:block card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-brand-50 text-brand-700 text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Organization</th>
                  <th className="px-4 py-3 font-semibold">City</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-brand-100">
                    <td className="px-4 py-3">
                      <p className="font-medium text-brand-900">{u.name}</p>
                      <p className="text-xs text-brand-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-brand-700">{u.role}</td>
                    <td className="px-4 py-3 text-brand-700">{u.organization || '—'}</td>
                    <td className="px-4 py-3 text-brand-700">{u.city || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                    <td className="px-4 py-3 text-brand-500 text-xs">{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                    <td className="px-4 py-3 text-right">
                      {u.role !== 'ADMIN' && (
                        <button onClick={() => setConfirmTarget(u)} className={u.status === 'ACTIVE' ? 'btn-danger !text-xs !px-3 !py-1.5' : 'btn-primary !text-xs !px-3 !py-1.5'}>
                          {u.status === 'ACTIVE' ? <><ShieldOff size={13} /> Deactivate</> : <><ShieldCheck size={13} /> Activate</>}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {users.map((u) => (
              <div key={u.id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-brand-900">{u.name}</p>
                    <p className="text-xs text-brand-500">{u.email}</p>
                  </div>
                  <StatusBadge status={u.status} />
                </div>
                <p className="text-xs text-brand-600 mb-3">{u.role} · {u.organization || 'No organization'} · {u.city || 'No city'}</p>
                {u.role !== 'ADMIN' && (
                  <button onClick={() => setConfirmTarget(u)} className={u.status === 'ACTIVE' ? 'btn-danger w-full !text-xs' : 'btn-primary w-full !text-xs'}>
                    {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                  </button>
                )}
              </div>
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary !px-3 disabled:opacity-40">Previous</button>
              <span className="text-sm text-brand-600 px-2">Page {meta.page} of {meta.totalPages}</span>
              <button disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary !px-3 disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={toggleStatus}
        loading={acting}
        danger={confirmTarget?.status === 'ACTIVE'}
        title={confirmTarget?.status === 'ACTIVE' ? 'Deactivate user' : 'Activate user'}
        description={`Are you sure you want to ${confirmTarget?.status === 'ACTIVE' ? 'deactivate' : 'activate'} ${confirmTarget?.name}?`}
        confirmLabel={confirmTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
      />
    </div>
  );
}
