import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useToastStore } from '../../store/toastStore';

const icons = {
  success: <CheckCircle size={16} className="text-green-600 shrink-0" />,
  error: <XCircle size={16} className="text-red-600 shrink-0" />,
  warning: <AlertCircle size={16} className="text-amber-600 shrink-0" />,
  info: <Info size={16} className="text-blue-600 shrink-0" />,
};

const bgClass = {
  success: 'border-green-100 bg-green-50',
  error: 'border-red-100 bg-red-50',
  warning: 'border-amber-100 bg-amber-50',
  info: 'border-blue-100 bg-blue-50',
};

export const ToastContainer: React.FC = () => {
  const { toasts, remove } = useToastStore();

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-md ${bgClass[t.type]} animate-in slide-in-from-right-4 duration-200`}
        >
          {icons[t.type]}
          <p className="text-sm text-text-primary flex-1">{t.message}</p>
          <button onClick={() => remove(t.id)} className="text-text-muted hover:text-text-primary transition-colors">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
