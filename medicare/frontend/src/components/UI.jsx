import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toastState, setToastState] = useState({ message: '', type: 'success', visible: false });
  const timerRef = useRef(null);

  const push = useCallback((message, type = 'success') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToastState({ message, type, visible: true });
    timerRef.current = setTimeout(() => {
      setToastState((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, []);

  const bgClass =
    toastState.type === 'error'
      ? 'bg-red-700 border-red-400/35'
      : 'bg-teal-800 dark:bg-teal-700 border-teal-400/30';

  return (
    <ToastContext.Provider value={{ toast: push }}>
      {children}
      <div
        id="toast"
        className={`fixed top-20 right-6 z-[95] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-2xl border flex items-center gap-2.5 transition-all duration-300 ${bgClass} ${
          toastState.visible ? 'translate-y-0 opacity-100' : '-translate-y-6 opacity-0 pointer-events-none'
        }`}
      >
        <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse shrink-0" />
        <span>{toastState.message}</span>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

export function StatusPill({ status, textOnly = false }) {
  const s = String(status || '').toUpperCase();
  const pillMap = {
    CONFIRMED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    COMPLETED: 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300',
    REPORT_READY: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    DELIVERED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    IN_STOCK: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    WAITING: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    SAMPLE_COLLECTED: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    LOW_STOCK: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
    NO_SHOW: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
    OUT_OF_STOCK: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
    EXPIRED: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
    BOOKED: 'bg-slate-100 text-slate-700 dark:bg-teal-950/60 dark:text-slate-300'
  };
  const textMap = {
    CONFIRMED: 'text-emerald-600 dark:text-emerald-400',
    COMPLETED: 'text-[#0F766E] dark:text-[#14B8A6]',
    REPORT_READY: 'text-emerald-600 dark:text-emerald-400',
    DELIVERED: 'text-emerald-600 dark:text-emerald-400',
    PENDING: 'text-amber-600 dark:text-amber-400',
    SAMPLE_COLLECTED: 'text-amber-600 dark:text-amber-400',
    CANCELLED: 'text-red-600 dark:text-red-400',
    NO_SHOW: 'text-red-600 dark:text-red-400',
    BOOKED: 'text-slate-500 dark:text-slate-400'
  };
  const label = s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\B\w+/g, (w) => w.toLowerCase());
  if (textOnly) {
    return <span className={`text-xs font-semibold ${textMap[s] || 'text-slate-600 dark:text-slate-300'}`}>{label}</span>;
  }
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${pillMap[s] || 'bg-slate-100 text-slate-600 dark:bg-teal-950/60 dark:text-slate-300'}`}>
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
    <div className={`${sz} ${bg} rounded-full text-white flex items-center justify-center font-bold shrink-0 shadow-sm`}>
      {initials}
    </div>
  );
}

export function Button({ variant = 'primary', className = '', children, ...props }) {
  const styles = {
    primary: 'bg-[#0F766E] hover:bg-[#0D5D56] dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] dark:text-slate-950 text-white',
    secondary: 'bg-white/90 dark:bg-[#0D232E]/85 hover:bg-white dark:hover:bg-[#112E3C] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-teal-400/25',
    navy: 'bg-[#0F2A3D] hover:bg-[#163a54] text-white',
    danger: 'bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60'
  };
  return (
    <button
      {...props}
      className={`px-4 py-2 rounded-lg text-xs font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant] || styles.primary} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({ children, lift = false, onClick, className = '' }) {
  return (
    <div
      onClick={onClick}
      className={`glass-card rounded-xl p-5 ${lift ? 'hover-lift-card' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function Modal({ open = true, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className={`glass-modal rounded-2xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto p-6 space-y-4`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-teal-400/20 pb-3">
            <h3 className="text-lg font-bold">{title}</h3>
            {onClose && (
              <button onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-teal-950/60 flex items-center justify-center text-slate-400">
                ✕
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function KpiCard({ label, value, sub, subColor = 'text-slate-500 dark:text-slate-400', icon, onClick }) {
  return (
    <Card lift onClick={onClick}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
          {sub && <p className={`text-xs font-medium mt-1 ${subColor}`}>{sub}</p>}
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] dark:bg-teal-500/15 text-[#0F766E] dark:text-[#14B8A6] flex items-center justify-center text-base font-bold shrink-0">
            {icon}
          </div>
        )}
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
          <tr className="border-b border-slate-200 dark:border-teal-400/20 text-slate-500 dark:text-slate-400">
            {columns.map((c) => (
              <th key={c.key} className="py-2.5 px-3 font-semibold">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-teal-400/10">
          {rows.map((r, idx) => (
            <tr
              key={r.id ?? idx}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              className={onRowClick ? 'hover:bg-[#F0FDFA]/70 dark:hover:bg-teal-950/35 cursor-pointer transition' : ''}
            >
              {columns.map((c) => (
                <td key={c.key} className="py-3 px-3 text-slate-700 dark:text-slate-200">{c.render ? c.render(r) : r[c.key]}</td>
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
        <div key={i} className="glass-card rounded-xl p-5 space-y-2.5">
          <div className="h-4 bg-slate-200 dark:bg-teal-950/70 rounded w-1/3" />
          <div className="h-3 bg-slate-100 dark:bg-teal-950/40 rounded w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = '📋', title = 'No records found', sub = '' }) {
  return (
    <Card className="text-center py-10">
      <div className="text-2xl mb-2">{icon}</div>
      <p className="text-base font-semibold text-slate-800 dark:text-slate-100">{title}</p>
      {sub && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{sub}</p>}
    </Card>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-200 rounded-xl p-4 flex items-center justify-between gap-3">
      <span className="text-sm font-medium">{message || 'Something went wrong'}</span>
      {onRetry && (
        <button onClick={onRetry} className="text-xs font-semibold px-3 py-1.5 bg-red-600 text-white rounded-lg shrink-0">
          Retry
        </button>
      )}
    </div>
  );
}
