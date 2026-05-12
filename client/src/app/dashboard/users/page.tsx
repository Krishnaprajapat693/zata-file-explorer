'use client';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/useToast';
import api from '@/lib/api';
import { SubUser, Policy } from '@/types';
import Modal from '@/components/ui/Modal';
import {
  Users, Plus, Edit3, Trash2, Shield, UserCheck, UserX, Loader2, KeyRound
} from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState<SubUser[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState<SubUser | null>(null);
  const [showDelete, setShowDelete] = useState<SubUser | null>(null);
  const [form, setForm] = useState({ username: '', accessKey: '', secretKey: '', policyIds: [] as string[] });
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const fetch = async () => {
    try {
      const [uRes, pRes] = await Promise.all([api.get('/users'), api.get('/policies')]);
      if (uRes.data.success) setUsers(uRes.data.users);
      if (pRes.data.success) setPolicies(pRes.data.policies);
    } catch { addToast('error', 'Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    if (!form.username || !form.accessKey || !form.secretKey) {
      addToast('error', 'All fields are required'); return;
    }
    setSaving(true);
    try {
      await api.post('/users', form);
      addToast('success', 'Sub-user created');
      setShowCreate(false);
      setForm({ username: '', accessKey: '', secretKey: '', policyIds: [] });
      fetch();
    } catch (err: any) { addToast('error', err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleUpdate = async () => {
    if (!showEdit) return;
    setSaving(true);
    try {
      await api.put(`/users/${showEdit._id}`, { username: form.username, policyIds: form.policyIds });
      addToast('success', 'Sub-user updated');
      setShowEdit(null);
      fetch();
    } catch { addToast('error', 'Failed to update'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!showDelete) return;
    try {
      await api.delete(`/users/${showDelete._id}`);
      addToast('success', 'Sub-user deleted');
      setShowDelete(null);
      fetch();
    } catch { addToast('error', 'Failed to delete'); }
  };

  const togglePolicy = (id: string) => {
    setForm(f => ({
      ...f,
      policyIds: f.policyIds.includes(id) ? f.policyIds.filter(p => p !== id) : [...f.policyIds, id]
    }));
  };

  const openEdit = (u: SubUser) => {
    setForm({ username: u.username, accessKey: '', secretKey: '', policyIds: u.policies.map(p => p._id) });
    setShowEdit(u);
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide">Sub-Users</h1>
          <p className="text-sm font-bold text-white/50 tracking-widest mt-2 uppercase">Manage team access to your Zata storage</p>
        </div>
        <button onClick={() => { setForm({ username: '', accessKey: '', secretKey: '', policyIds: [] }); setShowCreate(true); }}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black tracking-widest uppercase text-[#1a0b2e] bg-gradient-to-r from-white to-white/80 hover:scale-105 transition-all duration-300 shadow-[0_10px_25px_rgba(255,255,255,0.2)]">
          <Plus size={18} /> Add Sub-User
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-[#FFF3E6]/40" /></div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 glass-card">
          <Users size={48} className="mx-auto text-[#FFF3E6]/15 mb-4" />
          <p className="text-[#FFF3E6]/50">No sub-users yet</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-left px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest">User</th>
                <th className="text-left px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest hidden sm:table-cell">Policies</th>
                <th className="text-left px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest hidden md:table-cell">Status</th>
                <th className="text-right px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b border-white/5 hover:bg-white/[0.05] transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300">
                        <span className="text-sm font-black text-white">{u.username.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="text-base font-bold text-white">{u.username}</p>
                        <p className="text-xs font-bold tracking-widest text-white/40 mt-1 uppercase">Created {new Date(u.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 hidden sm:table-cell">
                    <div className="flex flex-wrap gap-2">
                      {u.policies.map(p => (
                        <span key={p._id} className="px-3 py-1 text-[11px] rounded-lg bg-white/10 text-white font-bold tracking-widest uppercase">{p.name}</span>
                      ))}
                      {!u.policies.length && <span className="text-xs font-bold tracking-widest text-white/30 uppercase">None</span>}
                    </div>
                  </td>
                  <td className="px-8 py-5 hidden md:table-cell">
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 text-[11px] rounded-lg font-bold tracking-widest uppercase shadow-inner ${
                      u.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                      {u.isActive ? <UserCheck size={14} /> : <UserX size={14} />}
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button onClick={() => openEdit(u)} className="p-3 rounded-xl hover:bg-white/10 transition-colors shadow-inner">
                        <Edit3 size={18} className="text-white/60 hover:text-white" />
                      </button>
                      <button onClick={() => setShowDelete(u)} className="p-3 rounded-xl bg-red-500/10 hover:bg-red-500/30 transition-colors shadow-inner">
                        <Trash2 size={18} className="text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Sub-User">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-1.5">Username</label>
            <input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] text-sm focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-1.5">Zata Access Key</label>
            <div className="relative">
              <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#FFF3E6]/30" />
              <input type="text" value={form.accessKey} onChange={e => setForm({ ...form, accessKey: e.target.value })}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] text-sm focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-1.5">Zata Secret Key</label>
            <div className="relative">
              <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#FFF3E6]/30" />
              <input type="password" value={form.secretKey} onChange={e => setForm({ ...form, secretKey: e.target.value })}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] text-sm focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-2">Assign Policies</label>
            <div className="space-y-2 max-h-36 overflow-y-auto">
              {policies.map(p => (
                <label key={p._id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#FFF3E6]/10 cursor-pointer transition-smooth">
                  <input type="checkbox" checked={form.policyIds.includes(p._id)} onChange={() => togglePolicy(p._id)}
                    className="rounded border-[#FFF3E6]/30 bg-transparent text-[#FFF3E6] focus:ring-[#FFF3E6]" />
                  <div>
                    <p className="text-sm font-medium text-[#FFF3E6]">{p.name}</p>
                    <p className="text-xs text-[#FFF3E6]/40">{p.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => setShowCreate(false)} className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth">Cancel</button>
            <button onClick={handleCreate} disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#381932] bg-[#FFF3E6] disabled:opacity-50 transition-smooth flex items-center gap-2">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Create
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!showEdit} onClose={() => setShowEdit(null)} title="Edit Sub-User">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-1.5">Username</label>
            <input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] text-sm focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-2">Policies</label>
            <div className="space-y-2 max-h-36 overflow-y-auto">
              {policies.map(p => (
                <label key={p._id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#FFF3E6]/10 cursor-pointer transition-smooth">
                  <input type="checkbox" checked={form.policyIds.includes(p._id)} onChange={() => togglePolicy(p._id)}
                    className="rounded border-[#FFF3E6]/30 bg-transparent text-[#FFF3E6]" />
                  <div>
                    <p className="text-sm font-medium text-[#FFF3E6]">{p.name}</p>
                    <p className="text-xs text-[#FFF3E6]/40">{p.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => setShowEdit(null)} className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth">Cancel</button>
            <button onClick={handleUpdate} disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#381932] bg-[#FFF3E6] disabled:opacity-50 transition-smooth">Save</button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={!!showDelete} onClose={() => setShowDelete(null)} title="Delete Sub-User">
        <div className="space-y-4">
          <p className="text-sm text-[#FFF3E6]/70">
            Delete <strong>{showDelete?.username}</strong>? This removes all their access.
          </p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowDelete(null)} className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth">Cancel</button>
            <button onClick={handleDelete}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition-smooth flex items-center gap-2">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
