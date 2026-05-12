'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import api from '@/lib/api';
import { Bucket } from '@/types';
import {
  HardDrive, Plus, Trash2, ArrowRight, Database, FolderOpen, Clock, Loader2
} from 'lucide-react';
import Modal from '@/components/ui/Modal';

export default function DashboardPage() {
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newBucketName, setNewBucketName] = useState('');
  const [creating, setCreating] = useState(false);
  const { user } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const fetchBuckets = async () => {
    try {
      const res = await api.get('/buckets');
      if (res.data.success) setBuckets(res.data.buckets);
    } catch (err: any) {
      addToast('error', 'Failed to load buckets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBuckets(); }, []);

  const handleCreate = async () => {
    if (!newBucketName.trim()) return;
    setCreating(true);
    try {
      await api.post('/buckets', { bucketName: newBucketName.trim() });
      addToast('success', `Bucket "${newBucketName}" created`);
      setNewBucketName('');
      setShowCreate(false);
      fetchBuckets();
    } catch (err: any) {
      addToast('error', err.response?.data?.message || 'Failed to create bucket');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#FFF3E6]">Welcome back, {user?.username}</h1>
          <p className="text-sm text-[#FFF3E6]/50 mt-1">Manage your Zata cloud storage</p>
        </div>
        {user?.role === 'admin' && (
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#FFF3E6] border border-[#FFF3E6] hover:bg-[#FFF3E6] hover:text-[#381932] transition-smooth"
            id="create-bucket-btn">
            <Plus size={16} />
            New Bucket
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
        {[
          { label: 'Total Buckets', value: buckets.length, icon: HardDrive },
          { label: 'Role', value: user?.role === 'admin' ? 'Administrator' : 'Sub-User', icon: Database },
          { label: 'Last Login', value: 'Just now', icon: Clock },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-8 flex items-center gap-6 hover:scale-[1.02] transition-transform duration-300" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="w-14 h-14 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center shadow-inner">
              <stat.icon size={24} className="text-white" />
            </div>
            <div>
              <p className="text-sm text-white/50 font-bold tracking-widest uppercase mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Buckets Grid */}
      <div className="space-y-6">
        <h2 className="text-xl font-black text-white tracking-wide">Your Buckets</h2>
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={32} className="animate-spin text-[#FFF3E6]/40" />
          </div>
        ) : buckets.length === 0 ? (
          <div className="text-center py-16 glass-card">
            <FolderOpen size={48} className="mx-auto text-[#FFF3E6]/20 mb-4" />
            <p className="text-[#FFF3E6]/50">No buckets found. Create your first bucket to get started.</p>
          </div>
        ) : (
          <div className="items-center justify-center text-center grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {buckets.map((bucket, i) => (
              <div key={bucket.name}
                className="glass-card p-8 cursor-pointer group hover:scale-[1.02] hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] transition-all duration-300 animate-fade-in flex flex-col justify-between min-h-[160px]"
                style={{ animationDelay: `${i * 0.05}s` }}
                onClick={() => router.push(`/dashboard/buckets/${bucket.name}`)}>
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300">
                    <HardDrive size={22} className="text-white" />
                  </div>
                  <ArrowRight size={20} className="text-white/30 group-hover:text-white group-hover:translate-x-2 transition-all duration-300" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white truncate">{bucket.name}</h3>
                  <p className="text-xs font-bold text-white/50 tracking-wider mt-2 uppercase">
                    Created {new Date(bucket.creationDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Bucket Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Bucket">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#FFF3E6]/80 mb-2">Bucket Name</label>
            <input type="text" value={newBucketName}
              onChange={e => setNewBucketName(e.target.value)}
              placeholder="my-bucket-name"
              className="w-full px-4 py-3 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] placeholder-[#FFF3E6]/30 text-sm focus:outline-none focus:border-[#FFF3E6]/40 focus:bg-[#FFF3E6]/10 transition-smooth"
              id="new-bucket-name" />
            <p className="text-xs text-[#FFF3E6]/40 mt-1.5">Lowercase, no spaces, use hyphens</p>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowCreate(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth">
              Cancel
            </button>
            <button onClick={handleCreate} disabled={creating || !newBucketName.trim()}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#381932] bg-[#FFF3E6] disabled:opacity-50 transition-smooth flex items-center gap-2">
              {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Create
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
