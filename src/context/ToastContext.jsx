import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = 'info', title, message, duration = 4500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const toast = {
    success: (message, title = 'Saved') => addToast({ type: 'success', title, message }),
    error: (message, title = 'Error') => addToast({ type: 'error', title, message, duration: 6500 }),
    info: (message, title = 'Notice') => addToast({ type: 'info', title, message }),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((item) => {
          const palette =
            item.type === 'success'
              ? 'border-[#47745B]/30 bg-[#FAF7F3] text-[#292321]'
              : item.type === 'error'
                ? 'border-[#A33D42]/40 bg-[#FDF3F3] text-[#7D262B]'
                : 'border-[#E6DCD5] bg-[#FAF7F3] text-[#292321]';

          const Icon =
            item.type === 'success'
              ? CheckCircle2
              : item.type === 'error'
                ? AlertCircle
                : Info;

          const iconColor =
            item.type === 'success'
              ? 'text-[#47745B]'
              : item.type === 'error'
                ? 'text-[#A33D42]'
                : 'text-[#A85F68]';

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${palette}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                {item.title && <p className="text-xs font-semibold uppercase tracking-wider">{item.title}</p>}
                <p className="mt-0.5 text-sm leading-snug">{item.message}</p>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => removeToast(item.id)}
                className="rounded-md p-1 text-[#786E69] hover:bg-black/5 hover:text-[#292321]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
