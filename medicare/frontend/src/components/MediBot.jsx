import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { apiBase } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from './UI';

const SUBTITLES = {
  LOGIN: 'Login Helper & Role Guide',
  PATIENT: 'Patient Health & Navigation Guide',
  DOCTOR: 'Doctor Clinical Copilot',
  PHARMACIST: 'Dispensary & Inventory Copilot',
  ADMIN: 'Hospital Operations & Analytics Copilot'
};

const QUICK_CHIPS = {
  LOGIN: [
    { label: 'Which role should I pick?', prompt: 'Which role should I pick?' },
    { label: 'Fill Patient demo', prompt: 'Fill Patient demo', demoRole: 'PATIENT' },
    { label: 'Fill Admin demo', prompt: 'Fill Admin demo', demoRole: 'ADMIN' },
    { label: 'Password help', prompt: 'Password help' }
  ],
  PATIENT: [
    { label: 'How do I book a doctor?', prompt: 'How do I book a doctor?', to: '/patient/doctors' },
    { label: 'Download my lab report', prompt: 'Download my lab report', to: '/patient/labs', botEvent: { action: 'open_lab_report' } },
    { label: 'Order from Rx #RX-5', prompt: 'Check my prescriptions and order medicines', to: '/patient/prescriptions' },
    { label: 'Reschedule visit', prompt: 'How do I reschedule my upcoming visit?', to: '/patient/appointments' }
  ],
  DOCTOR: [
    { label: 'Check Priya allergy alert', prompt: 'Check Priya allergy alert', to: '/doctor/queue' },
    { label: "Open Today's Queue", prompt: "Summarize today's queue", to: '/doctor/queue' },
    { label: 'Write prescription', prompt: 'Open Write Prescription workflow', to: '/doctor/queue', botEvent: { action: 'open_write_rx' } },
    { label: 'Order lab test', prompt: 'Open Order Diagnostic Lab workflow', to: '/doctor/queue', botEvent: { action: 'open_order_lab' } }
  ],
  PHARMACIST: [
    { label: 'Check low stock & expired', prompt: 'Check low stock & expired medicines', to: '/pharmacist/medicines', botEvent: { action: 'filter_out_expired' } },
    { label: 'Fulfil pending orders', prompt: 'Check pending pharmacy orders', to: '/pharmacist/orders' },
    { label: 'Update lab samples', prompt: 'Check lab bookings status', to: '/pharmacist/labs' },
    { label: 'Export inventory CSV', prompt: 'Export inventory CSV', to: '/pharmacist/medicines', botEvent: { action: 'export_inventory_csv' } }
  ],
  ADMIN: [
    { label: 'Summarize 7-day OPD trend', prompt: 'Summarize 7-day OPD trend and top departments' },
    { label: 'Onboard new doctor', prompt: 'Onboard new doctor', to: '/admin/doctors', botEvent: { action: 'open_add_doctor' } },
    { label: 'Check zero-stock alerts', prompt: 'Check zero-stock alerts', to: '/admin/medicines', botEvent: { action: 'filter_out_expired' } },
    { label: 'Export overview CSV', prompt: 'Export overview CSV', action: 'export_csv' }
  ]
};

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, idx) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return <strong key={idx}>{p.slice(2, -2)}</strong>;
    }
    if (p.startsWith('`') && p.endsWith('`')) {
      return <code key={idx} className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-[10px]">{p.slice(1, -1)}</code>;
    }
    return <span key={idx}>{p}</span>;
  });
}

export default function MediBot() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const feedRef = useRef(null);

  const roleKey = user?.role || 'LOGIN';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    setMessages([
      {
        from: 'bot',
        text: user
          ? `Hello **${user.name}**! I am your **${SUBTITLES[roleKey]}**. Use a quick chip below or ask about your ${user.role.toLowerCase()} workflows.`
          : 'Welcome to **MediCare**! Click a role card or quick chip to autofill demo credentials, or ask about signing in.',
        actions: []
      }
    ]);
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [messages, typing, open]);

  const runAction = async (act) => {
    if (act.type === 'navigate' && act.to) {
      navigate(act.to);
    }
    if (act.botEvent) {
      setTimeout(() => window.dispatchEvent(new CustomEvent('medicare:bot-action', { detail: act.botEvent })), 140);
    }
    if (act.type === 'export_csv') {
      try {
        const token = localStorage.getItem('medicare_token');
        const res = await fetch(`${apiBase}/admin/export/appointments.csv`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'appointments.csv';
        a.click();
        URL.revokeObjectURL(url);
        toast('Exported Admin overview CSV');
      } catch {
        toast('CSV export failed', 'error');
      }
    }
  };

  const sendMessage = async (text, preset) => {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;

    if (preset?.demoRole) {
      window.dispatchEvent(new CustomEvent('medicare:fill-demo', { detail: { role: preset.demoRole } }));
    }
    if (preset?.action === 'export_csv') {
      await runAction({ type: 'export_csv' });
    } else if (preset?.to) {
      navigate(preset.to);
      if (preset.botEvent) {
        setTimeout(() => window.dispatchEvent(new CustomEvent('medicare:bot-action', { detail: preset.botEvent })), 180);
      }
    }

    setMessages((m) => [...m, { from: 'user', text: trimmed }]);
    setInput('');
    setTyping(true);
    try {
      const { data } = await api.post('/ai/chat', { message: trimmed, path: location.pathname });
      setMessages((m) => [...m, { from: 'bot', text: data.reply, actions: data.actions || [], provider: data.provider }]);
    } catch {
      setMessages((m) => [...m, { from: 'bot', text: 'Unable to reach MediBot service right now. Please try again.', actions: [] }]);
    } finally {
      setTyping(false);
    }
  };

  const chips = QUICK_CHIPS[roleKey] || QUICK_CHIPS.LOGIN;

  return (
    <div className="fixed bottom-[22px] right-[22px] z-[90] flex flex-col items-end gap-3">
      {open && (
        <div className="glass-modal w-[360px] max-w-[calc(100vw-32px)] h-[380px] rounded-[22px] flex flex-col overflow-hidden">
          <div
            className="px-4 py-3 text-white flex items-center justify-between shrink-0"
            style={{ background: 'linear-gradient(135deg, #063431 0%, #0F766E 100%)' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 40 40" className="w-6 h-6">
                  <rect x="8" y="10" width="24" height="20" rx="7" fill="#FFFFFF" />
                  <rect x="11" y="14" width="18" height="9" rx="4" fill="#062E2B" />
                  <circle cx="16" cy="18.5" r="2" fill="#22D3EE" />
                  <circle cx="24" cy="18.5" r="2" fill="#22D3EE" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold flex items-center gap-1.5">
                  <span>MediBot AI</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="text-[11px] text-teal-100 truncate">{SUBTITLES[roleKey]}</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} title="Minimize" className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold">
              —
            </button>
          </div>

          <div ref={feedRef} className="flex-1 p-3 overflow-y-auto space-y-2.5 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl leading-relaxed ${
                    m.from === 'user'
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'bg-white dark:bg-[#0D232E] border border-slate-200 dark:border-teal-400/20 text-slate-800 dark:text-slate-100 shadow-sm'
                  }`}
                >
                  {renderFormattedText(m.text)}
                </div>
                {m.actions?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {m.actions.map((a, i) => (
                      <button
                        key={i}
                        onClick={() => runAction(a)}
                        className="px-2.5 py-1 rounded-full bg-[#F0FDFA] dark:bg-teal-500/20 border border-teal-200 dark:border-teal-400/30 text-[#0F766E] dark:text-[#14B8A6] text-[11px] font-semibold hover:bg-teal-100"
                      >
                        {a.label} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="text-[11px] text-slate-400 italic">MediBot is typing...</div>
            )}
          </div>

          <div className="px-3 py-2 border-t border-slate-200 dark:border-teal-400/20 flex gap-1.5 overflow-x-auto bg-slate-50/80 dark:bg-[#081A22]/80 shrink-0">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => sendMessage(c.prompt, c)}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-[#0D232E] border border-teal-700/20 dark:border-teal-400/25 text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:bg-[#F0FDFA] whitespace-nowrap shrink-0"
              >
                {c.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="p-2.5 border-t border-slate-200 dark:border-teal-400/20 flex gap-2 shrink-0"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask MediBot or describe an issue..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-teal-400/25 bg-transparent text-xs focus:outline-none focus:border-[#0F766E]"
            />
            <button className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D5D56] dark:bg-[#14B8A6] dark:text-slate-950 text-white text-xs font-semibold">
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Open MediBot AI"
        className="animate-bot-float relative w-[58px] h-[58px] rounded-[18px] bg-gradient-to-br from-[#084C46] via-[#0F766E] to-[#14B8A6] border-2 border-white/40 shadow-2xl flex items-center justify-center transition hover:scale-105"
      >
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white dark:border-slate-900" />
        <svg viewBox="0 0 40 40" className="w-10 h-10">
          <line x1="20" y1="3.5" x2="20" y2="9" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="3" r="2.2" fill="#5EEAD4" />
          <rect x="4.5" y="16" width="3.5" height="8" rx="1.7" fill="#5EEAD4" />
          <rect x="32" y="16" width="3.5" height="8" rx="1.7" fill="#5EEAD4" />
          <rect x="8" y="10" width="24" height="20" rx="7" fill="#FFFFFF" />
          <rect x="11" y="14" width="18" height="9" rx="4" fill="#062E2B" />
          <circle cx="16" cy="18.5" r="2.1" fill="#22D3EE" className="animate-eye-blink" />
          <circle cx="24" cy="18.5" r="2.1" fill="#22D3EE" className="animate-eye-blink" />
          <circle cx="12.5" cy="24.8" r="1.8" fill="#FDA4AF" opacity="0.9" />
          <circle cx="27.5" cy="24.8" r="1.8" fill="#FDA4AF" opacity="0.9" />
          <path d="M16 25.5 Q20 28.5 24 25.5" fill="none" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
