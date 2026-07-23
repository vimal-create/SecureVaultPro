import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 25, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85, y: -10, transition: { duration: 0.2 } }}
              className={`flex items-start justify-between p-4 rounded-xl shadow-2xl border backdrop-blur-md
                ${
                  toast.type === 'success'
                    ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400'
                    : toast.type === 'error'
                    ? 'bg-red-950/80 border-red-500/40 text-red-400'
                    : toast.type === 'warning'
                    ? 'bg-amber-950/80 border-amber-500/40 text-amber-400'
                    : 'bg-sky-950/80 border-sky-500/40 text-sky-400'
                }`}
            >
              <div className="flex items-start gap-3 flex-1">
                <span className="mt-0.5 shrink-0">
                  {toast.type === 'success' && <CheckCircle size={18} />}
                  {toast.type === 'error' && <XCircle size={18} />}
                  {toast.type === 'warning' && <AlertTriangle size={18} />}
                  {toast.type === 'info' && <Info size={18} />}
                </span>
                <p className="text-sm font-medium leading-tight">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="ml-3 shrink-0 opacity-60 hover:opacity-100 transition-opacity focus:outline-none"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
