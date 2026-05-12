'use client';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

const icons = { success: CheckCircle, error: AlertCircle, info: Info, warning: AlertTriangle };
const styles = {
  success: 'border-emerald-500 bg-emerald-50 text-emerald-800',
  error: 'border-red-500 bg-red-50 text-red-800',
  info: 'border-indigo-500 bg-indigo-50 text-indigo-800',
  warning: 'border-amber-500 bg-amber-50 text-amber-800',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-3 max-w-sm">
      {toasts.map(toast => {
        const Icon = icons[toast.type];
        return (
          <div key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border-l-4 shadow-lg animate-slide-in ${styles[toast.type]}`}>
            <Icon size={18} className="shrink-0" />
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            <button onClick={() => removeToast(toast.id)} className="shrink-0 hover:opacity-70">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
