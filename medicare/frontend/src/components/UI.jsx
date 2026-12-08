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
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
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

export function StatusPill({ status, textOnly = false }) {
  const s = String(status || '').toUpperCase();
  const pillMap = {
    CONFIRMED: 'bg-emerald-100 text-emerald-700',
    COMPLETED: 'bg-teal-100 text-teal-700',
    REPORT_READY: 'bg-emerald-100 text-emerald-700',
    DELIVERED: 'bg-emerald-100 text-emerald-700',
    IN_STOCK: 'bg-emerald-100 text-emerald-700',
    PENDING: 'bg-amber-100 text-amber-700',
    WAITING: 'bg-amber-100 text-amber-700',
    SAMPLE_COLLECTED: 'bg-amber-100 text-amber-700',
    LOW_STOCK: 'bg-amber-100 text-amber-700',
    CANCELLED: 'bg-red-100 text-red-700',
    NO_SHOW: 'bg-red-100 text-red-700',
    OUT_OF_STOCK: 'bg-red-100 text-red-700',
    EXPIRED: 'bg-red-100 text-red-700',
    BOOKED: 'bg-slate-100 text-slate-600'
  };
  const textMap = {
    CONFIRMED: 'text-emerald-600',
    COMPLETED: 'text-[#0F766E]',
    REPORT_READY: 'text-emerald-600',
    DELIVERED: 'text-emerald-600',
    PENDING: 'text-amber-600',
    SAMPLE_COLLECTED: 'text-amber-600',
    CANCELLED: 'text-red-600',
    NO_SHOW: 'text-red-600',
    BOOKED: 'text-slate-500'
  };
  const label = s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\B\w+/g, (w) => w.toLowerCase());
  if (textOnly) {
    return <span className={`text-xs font-semibold ${textMap[s] || 'text-slate-600'}`}>{label}</span>;
  }
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${pillMap[s] || 'bg-slate-100 text-slate-600'}`}>
      {label}
    </span>
  );
}

export function Avatar({ name = '?', variant = 'teal', size = 'md' }) {
  const clean = String(name).replace(/^Dr\.\s*/i, '').trim();
  const initials = clean.split(/\s+/).map((p) => p[0] || '').join('').slice(0, 2).toUpperCase() || '?';
  const bg = variant === 'blue' ? 'bg-sky-600' : variant === 'navy' ? 'bg-[#0F2A3D]' : 'bg-[#0F766E]';
  const sz = size === 'lg' ? 'w-14 h-14 text-base' : size === 'sm' ? 'w-9 h-9 text-xs' : 'w-11 h-11 text-sm';
  return (
    <div className={`${sz} ${bg} rounded-full text-white flex items-center justify-center font-bold shrink-0`}>
      {initials}
    </div>
  );
}

export function Button({ variant = 'primary', className = '', children, ...props }) {
  const styles = {
    primary: 'bg-[#0F766E] hover:bg-[#0d655e] text-white',
    secondary: 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200',
    navy: 'bg-[#0F2A3D] hover:bg-[#163a54] text-white',
    danger: 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
  };
  return (
    <button
      {...props}
      className={`px-4 py-2 rounded-lg text-xs font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant] || styles.primary} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`bg-white rounded-xl shadow-sm border border-slate-200/80 p-5 ${className}`}>{children}</div>;
}

export function KpiCard({ label, value, sub, subColor = 'text-slate-500', icon }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
          {sub && <p className={`text-xs font-medium mt-1 ${subColor}`}>{sub}</p>}
        </div>
        {icon && <div className="w-9 h-9 rounded-lg bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center text-base font-bold shrink-0">{icon}</div>}
      </div>
    </Card>
  );
}

export function DataTable({ columns, rows, onRowClick, emptyTitle = 'No records found' }) {
  if (!rows || !rows.length) return <EmptyState title={emptyTitle} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            {columns.map((c) => (
              <th key={c.key} className="py-2.5 px-3 font-semibold">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((r, idx) => (
            <tr
              key={r.id ?? idx}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              className={onRowClick ? 'hover:bg-[#F0FDFA]/60 cursor-pointer transition' : ''}
            >
              {columns.map((c) => (
                <td key={c.key} className="py-3 px-3 text-slate-700">{c.render ? c.render(r) : r[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="grid gap-4 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-2.5">
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="h-3 bg-slate-100 rounded w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = '📋', title = 'No records found', sub = '' }) {
  return (
    <Card className="text-center py-10">
      <div className="text-2xl mb-2">{icon}</div>
      <p className="text-base font-semibold text-slate-800">{title}</p>
      {sub && <p className="text-sm text-slate-500 mt-1">{sub}</p>}
    </Card>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center justify-between gap-3">
      <span className="text-sm font-medium">{message || 'Something went wrong'}</span>
      {onRetry && (
        <button onClick={onRetry} className="text-xs font-semibold px-3 py-1.5 bg-red-600 text-white rounded-lg shrink-0">
          Retry
        </button>
      )}
    </div>
  );
}
