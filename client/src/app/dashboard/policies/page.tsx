'use client';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/useToast';
import api from '@/lib/api';
import { Policy, PolicyStatement } from '@/types';
import Modal from '@/components/ui/Modal';
import { Shield, Plus, Edit3, Trash2, Loader2, Lock, Unlock, Code2 } from 'lucide-react';

const ACTIONS = [
  's3:GetObject', 's3:PutObject', 's3:DeleteObject',
  's3:ListBucket', 's3:ListAllMyBuckets',
  's3:CreateBucket', 's3:DeleteBucket', 's3:*',
];

const emptyStatement: PolicyStatement = { effect: 'Allow', actions: [], resources: ['*'] };

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState<Policy | null>(null);
  const [showDelete, setShowDelete] = useState<Policy | null>(null);
  const [showJson, setShowJson] = useState<Policy | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [statements, setStatements] = useState<PolicyStatement[]>([{ ...emptyStatement }]);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const fetchPolicies = async () => {
    try {
      const res = await api.get('/policies');
      if (res.data.success) setPolicies(res.data.policies);
    } catch { addToast('error', 'Failed to load policies'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPolicies(); }, []);

  const handleCreate = async () => {
    if (!name.trim()) { addToast('error', 'Name is required'); return; }
    setSaving(true);
    try {
      await api.post('/policies', { name, description, statements });
      addToast('success', 'Policy created');
      resetForm(); setShowCreate(false); fetchPolicies();
    } catch (err: any) { addToast('error', err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleUpdate = async () => {
    if (!showEdit) return;
    setSaving(true);
    try {
      await api.put(`/policies/${showEdit._id}`, { name, description, statements });
      addToast('success', 'Policy updated');
      setShowEdit(null); resetForm(); fetchPolicies();
    } catch { addToast('error', 'Failed to update'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!showDelete) return;
    try {
      await api.delete(`/policies/${showDelete._id}`);
      addToast('success', 'Policy deleted');
      setShowDelete(null); fetchPolicies();
    } catch (err: any) { addToast('error', err.response?.data?.message || 'Failed'); }
  };

  const resetForm = () => { setName(''); setDescription(''); setStatements([{ ...emptyStatement }]); };

  const openEdit = (p: Policy) => {
    setName(p.name); setDescription(p.description);
    setStatements(p.statements.length ? p.statements : [{ ...emptyStatement }]);
    setShowEdit(p);
  };

  const toggleAction = (stmtIdx: number, action: string) => {
    setStatements(prev => prev.map((s, i) => i !== stmtIdx ? s : {
      ...s, actions: s.actions.includes(action) ? s.actions.filter(a => a !== action) : [...s.actions, action]
    }));
  };

  const addStatement = () => setStatements(prev => [...prev, { ...emptyStatement }]);
  const removeStatement = (idx: number) => setStatements(prev => prev.filter((_, i) => i !== idx));

  const StatementEditor = () => (
    <div className="space-y-4">
      {statements.map((stmt, idx) => (
        <div key={idx} className="p-4 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#FFF3E6]/50 uppercase">Statement {idx + 1}</span>
            {statements.length > 1 && (
              <button onClick={() => removeStatement(idx)} className="text-red-400 hover:text-red-600 text-xs">Remove</button>
            )}
          </div>
          <div className="flex gap-2">
            {(['Allow', 'Deny'] as const).map(effect => (
              <button key={effect} onClick={() => setStatements(prev => prev.map((s, i) => i === idx ? { ...s, effect } : s))}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-smooth flex items-center gap-1 ${
                  stmt.effect === effect
                    ? effect === 'Allow' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                    : 'bg-[#FFF3E6]/10 text-[#FFF3E6]/50'
                }`}>
                {effect === 'Allow' ? <Unlock size={12} /> : <Lock size={12} />} {effect}
              </button>
            ))}
          </div>
          <div>
            <p className="text-xs font-medium text-[#FFF3E6]/60 mb-2">Actions</p>
            <div className="flex flex-wrap gap-1.5">
              {ACTIONS.map(action => (
                <button key={action} onClick={() => toggleAction(idx, action)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-smooth ${
                    stmt.actions.includes(action) ? 'bg-[#FFF3E6] text-[#381932]' : 'bg-[#FFF3E6]/10 text-[#FFF3E6]/60 hover:bg-[#FFF3E6]/20'
                  }`}>{action}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-[#FFF3E6]/60 mb-1.5">Resources</p>
            <input type="text" value={stmt.resources.join(', ')}
              onChange={e => setStatements(prev => prev.map((s, i) => i === idx ? { ...s, resources: e.target.value.split(',').map(r => r.trim()) } : s))}
              className="w-full px-3 py-2 rounded-lg bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-sm text-[#FFF3E6] focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth"
              placeholder="* or arn:aws:s3:::bucket/*" />
          </div>
        </div>
      ))}
      <button onClick={addStatement}
        className="w-full py-2 rounded-lg border-2 border-dashed border-[#FFF3E6]/20 text-sm text-[#FFF3E6]/50 hover:border-[#FFF3E6]/40 hover:text-[#FFF3E6]/70 transition-smooth">
        + Add Statement
      </button>
    </div>
  );

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-wide">Policies</h1>
          <p className="text-sm font-bold text-white/50 tracking-widest mt-2 uppercase">Define access control policies for sub-users</p>
        </div>
        <button onClick={() => { resetForm(); setShowCreate(true); }}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black tracking-widest uppercase text-[#1a0b2e] bg-gradient-to-r from-white to-white/80 hover:scale-105 transition-all duration-300 shadow-[0_10px_25px_rgba(255,255,255,0.2)]">
          <Plus size={18} /> New Policy
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-[#FFF3E6]/40" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {policies.map((p, i) => (
            <div key={p._id} className="glass-card p-8 animate-fade-in flex flex-col hover:scale-[1.02] transition-transform duration-300 shadow-inner group" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300">
                  <Shield size={22} className="text-white" />
                </div>
                <div className="flex gap-2">
                  {p.isDefault ? (
                    <span className="px-3 py-1 text-[10px] rounded-lg bg-emerald-500/20 text-emerald-300 font-bold tracking-widest uppercase shadow-inner">Default</span>
                  ) : (
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
                      <button onClick={() => openEdit(p)} className="p-2.5 rounded-xl hover:bg-white/10 transition-colors shadow-inner">
                        <Edit3 size={16} className="text-white/60 hover:text-white" />
                      </button>
                      <button onClick={() => setShowDelete(p)} className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/30 transition-colors shadow-inner">
                        <Trash2 size={16} className="text-red-400" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <h3 className="text-lg font-black text-white">{p.name}</h3>
              <p className="text-xs font-bold text-white/50 mt-2 mb-6 tracking-wide leading-relaxed">{p.description || 'No description'}</p>
              <div className="flex flex-wrap gap-2 mt-auto">
                {p.statements.flatMap(s => s.actions).slice(0, 4).map(a => (
                  <span key={a} className="px-2.5 py-1 text-[10px] rounded-lg bg-white/5 border border-white/10 text-white/70 font-mono tracking-wider">{a}</span>
                ))}
              </div>
              <button onClick={() => setShowJson(p)}
                className="mt-6 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-white/40 hover:text-white transition-colors w-fit pt-4 border-t border-white/10">
                <Code2 size={14} /> View JSON
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Policy Modal */}
      <Modal isOpen={showCreate || !!showEdit} onClose={() => { setShowCreate(false); setShowEdit(null); }}
        title={showEdit ? 'Edit Policy' : 'Create Policy'} maxWidth="max-w-2xl">
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-1.5">Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] text-sm focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-1.5">Description</label>
              <input type="text" value={description} onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] text-sm focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth" />
            </div>
          </div>
          <StatementEditor />
          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => { setShowCreate(false); setShowEdit(null); }}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth">Cancel</button>
            <button onClick={showEdit ? handleUpdate : handleCreate} disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#381932] bg-[#FFF3E6] disabled:opacity-50 transition-smooth flex items-center gap-2">
              {saving && <Loader2 size={14} className="animate-spin" />}
              {showEdit ? 'Save Changes' : 'Create Policy'}
            </button>
          </div>
        </div>
      </Modal>

      {/* JSON Preview */}
      <Modal isOpen={!!showJson} onClose={() => setShowJson(null)} title="Policy JSON" maxWidth="max-w-2xl">
        <pre className="p-4 rounded-xl bg-[#FFF3E6]/10 text-[#FFF3E6] text-xs overflow-x-auto font-mono">
          {showJson && JSON.stringify({ name: showJson.name, statements: showJson.statements }, null, 2)}
        </pre>
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={!!showDelete} onClose={() => setShowDelete(null)} title="Delete Policy">
        <div className="space-y-4">
          <p className="text-sm text-[#FFF3E6]/70">Delete policy <strong>{showDelete?.name}</strong>? Sub-users using it will lose these permissions.</p>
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
