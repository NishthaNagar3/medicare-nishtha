import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ toast: push }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
              t.type === 'error' ? 'bg-red-600' : t.type === 'info' ? 'bg-[#0F2A3D]' : 'bg-[#0F766E]'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

export function StatusPill({ status }) {
  const s = String(status || '').toUpperCase();
  const map = {
    CONFIRMED: 'bg-emerald-100 text-emerald-800',
    DELIVERED: 'bg-emerald-100 text-emerald-800',
    REPORT_READY: 'bg-emerald-100 text-emerald-800',
    PENDING: 'bg-amber-100 text-amber-800',
    BOOKED: 'bg-amber-100 text-amber-800',
    SAMPLE_COLLECTED: 'bg-amber-100 text-amber-800',
    CANCELLED: 'bg-red-100 text-red-800',
    NO_SHOW: 'bg-red-100 text-red-800',
    COMPLETED: 'bg-teal-100 text-teal-800'
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[s] || 'bg-slate-100 text-slate-700'}`}>
      {s.replace(/_/g, ' ')}
    </span>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`bg-white rounded-xl shadow-sm border border-slate-100 p-5 ${className}`}>{children}</div>;
}

export function KpiCard({ label, value, sub, icon }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-[#0F2A3D] mt-1">{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        {icon && <div className="w-10 h-10 rounded-lg bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center text-lg font-bold">{icon}</div>}
      </div>
    </Card>
  );
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-16 bg-slate-200 rounded-xl" />
      ))}
    </div>
  );
}

export function EmptyState({ title = 'No records found', sub = '' }) {
  return (
    <Card className="text-center py-10">
      <p className="text-base font-semibold text-[#0F2A3D]">{title}</p>
      {sub && <p className="text-sm text-slate-500 mt-1">{sub}</p>}
    </Card>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center justify-between">
      <span className="text-sm font-medium">{message || 'Something went wrong'}</span>
      {onRetry && (
        <button onClick={onRetry} className="text-xs font-semibold px-3 py-1.5 bg-red-600 text-white rounded-lg">
          Retry
        </button>
      )}
    </div>
  );
}
