'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import api from '@/lib/api';
import { FileItem } from '@/types';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Modal from '@/components/ui/Modal';
import {
  File, Folder, Upload, Download, Trash2, FolderPlus, RefreshCw, Loader2,
  FileText, FileImage, FileVideo, FileAudio, FileArchive, FileCode, MoreVertical
} from 'lucide-react';

const getFileIcon = (name: string) => {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  if (['jpg','jpeg','png','gif','svg','webp','bmp'].includes(ext)) return FileImage;
  if (['mp4','mov','avi','webm','mkv'].includes(ext)) return FileVideo;
  if (['mp3','wav','ogg','flac','aac'].includes(ext)) return FileAudio;
  if (['zip','rar','7z','tar','gz'].includes(ext)) return FileArchive;
  if (['js','ts','py','html','css','json','xml','md'].includes(ext)) return FileCode;
  return FileText;
};

const formatSize = (bytes?: number) => {
  if (!bytes) return '-';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MB';
  return (bytes / 1073741824).toFixed(2) + ' GB';
};

export default function BucketExplorerPage() {
  const params = useParams();
  const bucketName = params.bucketName as string;
  const [prefix, setPrefix] = useState('');
  const [items, setItems] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [showDelete, setShowDelete] = useState<FileItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [newFolderName, setNewFolderName] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const { user } = useAuth();
  const { addToast } = useToast();

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/files/${bucketName}`, { params: { prefix } });
      if (res.data.success) {
        setItems([...res.data.folders, ...res.data.files]);
      }
    } catch {
      addToast('error', 'Failed to load files');
    } finally {
      setLoading(false);
    }
  }, [bucketName, prefix]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  const handleUpload = async () => {
    if (!selectedFiles.length) return;
    setUploading(true);
    setUploadProgress(0);
    let uploaded = 0;

    for (const file of selectedFiles) {
      const formData = new FormData();
      formData.append('file', file);
      try {
        await api.post(`/files/${bucketName}/upload?prefix=${prefix}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            const fileProgress = e.loaded / (e.total || 1);
            const totalProgress = ((uploaded + fileProgress) / selectedFiles.length) * 100;
            setUploadProgress(Math.round(totalProgress));
          },
        });
        uploaded++;
      } catch {
        addToast('error', `Failed to upload ${file.name}`);
      }
    }

    addToast('success', `${uploaded} file(s) uploaded successfully`);
    setShowUpload(false);
    setSelectedFiles([]);
    setUploadProgress(0);
    setUploading(false);
    fetchFiles();
  };

  const handleDownload = async (key: string) => {
    try {
      const res = await api.get(`/files/${bucketName}/download`, { params: { key } });
      if (res.data.success) window.open(res.data.url, '_blank');
    } catch {
      addToast('error', 'Failed to generate download link');
    }
  };

  const handleDelete = async () => {
    if (!showDelete) return;
    try {
      await api.delete(`/files/${bucketName}`, { params: { key: showDelete.key } });
      addToast('success', 'File deleted');
      setShowDelete(null);
      fetchFiles();
    } catch {
      addToast('error', 'Failed to delete file');
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    try {
      await api.post(`/files/${bucketName}/folder?prefix=${prefix}`, { folderName: newFolderName.trim() });
      addToast('success', 'Folder created');
      setNewFolderName('');
      setShowNewFolder(false);
      fetchFiles();
    } catch {
      addToast('error', 'Failed to create folder');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) { setSelectedFiles(files); setShowUpload(true); }
  };

  return (
    <div className="space-y-8 animate-fade-in"
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Breadcrumb bucket={bucketName} prefix={prefix} onNavigate={setPrefix} />
        <div className="flex items-center gap-4">
          <button onClick={() => fetchFiles()}
            className="p-3 rounded-2xl hover:bg-white/10 transition-all duration-300 shadow-[0_5px_15px_rgba(0,0,0,0.1)]" title="Refresh">
            <RefreshCw size={18} className="text-white/60 hover:text-white transition-colors" />
          </button>
          <button onClick={() => setShowNewFolder(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold tracking-wide text-white border border-white/20 hover:bg-white/10 transition-all duration-300 shadow-[0_5px_15px_rgba(0,0,0,0.1)]">
            <FolderPlus size={18} /> New Folder
          </button>
          <button onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black tracking-widest uppercase text-[#1a0b2e] bg-gradient-to-r from-white to-white/80 hover:scale-105 transition-all duration-300 shadow-[0_10px_25px_rgba(255,255,255,0.2)]"
            id="upload-btn">
            <Upload size={18} /> Upload
          </button>
        </div>
      </div>

      {/* Drop zone overlay */}
      {dragOver && (
        <div className="fixed inset-0 z-40 bg-[#1a0b2e]/80 backdrop-blur-md flex items-center justify-center">
          <div className="glass-card p-16 text-center animate-scale-in border-2 border-dashed border-purple-500/50 shadow-[0_0_50px_rgba(168,85,247,0.3)]">
            <Upload size={64} className="mx-auto text-purple-400 mb-6 animate-bounce" />
            <p className="text-2xl font-black text-white tracking-widest uppercase">Drop files to upload</p>
          </div>
        </div>
      )}

      {/* File List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={32} className="animate-spin text-[#FFF3E6]/40" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 glass-card">
          <Folder size={48} className="mx-auto text-[#FFF3E6]/20 mb-4" />
          <p className="text-[#FFF3E6]/50 font-medium">This folder is empty</p>
          <p className="text-[#FFF3E6]/30 text-sm mt-1">Upload files or create a folder to get started</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-left px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest">Name</th>
                <th className="text-right px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest hidden sm:table-cell">Size</th>
                <th className="text-right px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest hidden md:table-cell">Modified</th>
                <th className="text-right px-8 py-5 text-xs font-bold text-white/50 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const Icon = item.type === 'folder' ? Folder : getFileIcon(item.name);
                return (
                  <tr key={item.key}
                    className="border-b border-white/5 hover:bg-white/[0.05] transition-colors animate-fade-in cursor-pointer group"
                    style={{ animationDelay: `${i * 0.03}s` }}
                    onClick={() => item.type === 'folder' && setPrefix(item.key)}>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300 ${
                          item.type === 'folder' ? 'bg-purple-500/20 text-purple-300' : 'bg-white/10 text-white/60'
                        }`}>
                          <Icon size={22} />
                        </div>
                        <span className="text-base font-bold text-white truncate max-w-xs">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm font-semibold text-white/50 text-right hidden sm:table-cell">
                      {item.type === 'folder' ? '-' : formatSize(item.size)}
                    </td>
                    <td className="px-8 py-5 text-sm font-semibold text-white/50 text-right hidden md:table-cell tracking-wider">
                      {item.lastModified ? new Date(item.lastModified).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-8 py-5 text-right">
                      {item.type === 'file' && (
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300" onClick={e => e.stopPropagation()}>
                          <button onClick={() => handleDownload(item.key)}
                            className="p-3 rounded-xl bg-white/5 hover:bg-white/20 transition-colors" title="Download">
                            <Download size={18} className="text-white" />
                          </button>
                          <button onClick={() => setShowDelete(item)}
                            className="p-3 rounded-xl bg-red-500/10 hover:bg-red-500/30 transition-colors" title="Delete">
                            <Trash2 size={18} className="text-red-400" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Modal */}
      <Modal isOpen={showUpload} onClose={() => { if (!uploading) { setShowUpload(false); setSelectedFiles([]); } }} title="Upload Files">
        <div className="space-y-4">
          <div className="border-2 border-dashed border-[#FFF3E6]/20 rounded-xl p-8 text-center hover:border-[#FFF3E6]/40 transition-smooth">
            <Upload size={32} className="mx-auto text-[#FFF3E6]/50 mb-3" />
            <p className="text-sm text-[#FFF3E6]/70 mb-2">Drag & drop files or click to browse</p>
            <input type="file" multiple onChange={e => setSelectedFiles(Array.from(e.target.files || []))}
              className="block w-full text-sm text-[#FFF3E6]/80 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#FFF3E6] file:text-[#381932] hover:file:opacity-90" />
          </div>
          {selectedFiles.length > 0 && (
            <div className="max-h-32 overflow-y-auto space-y-1.5">
              {selectedFiles.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-[#FFF3E6]/90 px-3 py-1.5 bg-[#FFF3E6]/10 rounded-lg">
                  <File size={14} /> <span className="truncate">{f.name}</span>
                  <span className="ml-auto text-xs text-[#FFF3E6]/60">{formatSize(f.size)}</span>
                </div>
              ))}
            </div>
          )}
          {uploading && (
            <div className="space-y-2">
              <div className="h-3 bg-[#FFF3E6]/10 rounded-full overflow-hidden">
                <div className="h-full progress-bar-fill rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }} />
              </div>
              <p className="text-xs text-[#FFF3E6]/60 text-center">{uploadProgress}% uploaded</p>
            </div>
          )}
          <div className="flex gap-3 justify-end">
            <button onClick={() => { setShowUpload(false); setSelectedFiles([]); }} disabled={uploading}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth disabled:opacity-50">
              Cancel
            </button>
            <button onClick={handleUpload} disabled={uploading || !selectedFiles.length}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#381932] bg-[#FFF3E6] disabled:opacity-50 transition-smooth flex items-center gap-2">
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>
      </Modal>

      {/* New Folder Modal */}
      <Modal isOpen={showNewFolder} onClose={() => setShowNewFolder(false)} title="Create Folder">
        <div className="space-y-4">
          <input type="text" value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
            placeholder="Folder name"
            className="w-full px-4 py-3 rounded-xl bg-[#FFF3E6]/5 border border-[#FFF3E6]/15 text-[#FFF3E6] placeholder-[#FFF3E6]/30 text-sm focus:outline-none focus:border-[#FFF3E6]/40 transition-smooth" />
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowNewFolder(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth">Cancel</button>
            <button onClick={handleCreateFolder} disabled={!newFolderName.trim()}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#381932] bg-[#FFF3E6] disabled:opacity-50 transition-smooth">Create</button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={!!showDelete} onClose={() => setShowDelete(null)} title="Delete File">
        <div className="space-y-4">
          <p className="text-sm text-[#FFF3E6]/80">
            Are you sure you want to delete <strong className="text-[#FFF3E6]">{showDelete?.name}</strong>? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowDelete(null)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 transition-smooth">Cancel</button>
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
