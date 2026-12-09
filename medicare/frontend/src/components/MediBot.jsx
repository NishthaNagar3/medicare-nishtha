import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { apiBase } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from './UI';

const SUBTITLES = {
  LOGIN: 'Login Helper',
  PATIENT: 'Patient Health Guide',
  DOCTOR: 'Doctor Clinical Copilot',
  PHARMACIST: 'Dispensary Copilot',
  ADMIN: 'Hospital Operations Copilot'
};

const QUICK_CHIPS = {
  LOGIN: [
    { label: 'How to sign in?', prompt: 'How do I sign in with demo accounts?' },
    { label: 'Patient registration', prompt: 'How do I register as a new patient?' }
  ],
  PATIENT: [
    { label: 'Next appointment', prompt: 'Check my next appointment', to: '/patient/appointments' },
    { label: 'Find a doctor', prompt: 'How do I find a doctor?', to: '/patient/doctors' },
    { label: 'My prescriptions', prompt: 'Check my prescriptions', to: '/patient/prescriptions' },
    { label: 'Lab reports', prompt: 'Check my lab reports', to: '/patient/labs' }
  ],
  DOCTOR: [
    { label: "Today's queue", prompt: "Summarize today's queue", to: '/doctor/queue' },
    { label: 'My appointments', prompt: 'Show appointments', to: '/doctor/appointments' },
    { label: 'Prescriptions', prompt: 'Open prescriptions', to: '/doctor/prescriptions' }
  ],
  PHARMACIST: [
    { label: 'Low-stock alerts', prompt: 'Which medicines are low on stock?', to: '/pharmacist/medicines' },
    { label: 'Pending orders', prompt: 'Check pending orders', to: '/pharmacist/orders' },
    { label: 'Lab bookings', prompt: 'Open lab bookings', to: '/pharmacist/labs' }
  ],
  ADMIN: [
    { label: 'Hospital summary', prompt: 'Summarize hospital metrics' },
    { label: 'Export CSV', prompt: 'Export appointments CSV', action: 'export_csv' },
    { label: 'Doctors & Staff', prompt: 'Manage doctors and staff', to: '/admin/doctors' }
  ]
};

export default function MediBot() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const roleKey = user?.role || 'LOGIN';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! I am MediBot. How can I help you navigate your workflow today?', actions: [] }
  ]);

  useEffect(() => {
    setMessages([
      {
        from: 'bot',
        text: user
          ? `Hello ${user.name}! (${SUBTITLES[roleKey]}). Ask me about your ${user.role.toLowerCase()} portal workflows.`
          : 'Welcome to MediCare! Click a role card on the left to autofill demo credentials, or ask me about signing in.',
        actions: []
      }
    ]);
  }, [user?.id, user?.role]);

  const runAction = async (act) => {
    if (act.type === 'navigate' && act.to) {
      navigate(act.to);
    } else if (act.type === 'export_csv') {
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
        toast('Exported appointments CSV');
      } catch {
        toast('CSV export failed', 'error');
      }
    }
  };

  const sendMessage = async (text, presetAction) => {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;
    if (presetAction?.action === 'export_csv') await runAction({ type: 'export_csv' });
    else if (presetAction?.to) navigate(presetAction.to);

    setMessages((m) => [...m, { from: 'user', text: trimmed }]);
    setInput('');
    setTyping(true);
    try {
      const { data } = await api.post('/ai/chat', { message: trimmed });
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
        <div className="glass-modal w-[360px] max-w-[calc(100vw-32px)] h-[380px] rounded-2xl flex flex-col overflow-hidden">
          <div
            className="px-4 py-3 text-white flex items-center justify-between shrink-0"
            style={{ background: 'linear-gradient(135deg, #063431 0%, #0F766E 100%)' }}
          >
            <div>
              <div className="text-sm font-bold flex items-center gap-1.5">
                <span>🤖</span>
                <span>MediBot</span>
              </div>
              <div className="text-[11px] text-teal-100">{SUBTITLES[roleKey]}</div>
            </div>
            <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold">
              ✕
            </button>
          </div>

          <div className="flex-1 p-3 overflow-y-auto space-y-2.5 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl leading-relaxed ${
                    m.from === 'user'
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {m.text}
                </div>
                {m.actions?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {m.actions.map((a, i) => (
                      <button
                        key={i}
                        onClick={() => runAction(a)}
                        className="px-2.5 py-1 rounded-full bg-[#F0FDFA] dark:bg-teal-500/20 border border-teal-200 dark:border-teal-500/30 text-[#0F766E] dark:text-[#14B8A6] text-[11px] font-semibold hover:bg-teal-100"
                      >
                        {a.label} -&gt;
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

          <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-1.5 bg-slate-50/70 dark:bg-slate-900/50">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => sendMessage(c.prompt, c)}
                className="px-2 py-1 rounded-full bg-white dark:bg-slate-800 border border-teal-700/20 dark:border-teal-400/20 text-[10px] font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:bg-[#F0FDFA]"
              >
                {c.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="p-2.5 border-t border-slate-200 dark:border-slate-700 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask MediBot..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs focus:outline-none focus:border-[#0F766E]"
            />
            <button className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D5D56] text-white text-xs font-semibold">
              Send
            </button>
          </form>
          <div className="px-3 py-1 text-[9px] text-slate-400 text-center border-t border-slate-100 dark:border-slate-800">
            Deterministic Role Copilot • Informational only
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Open MediBot Assistant"
        className="animate-bot-float relative w-[58px] h-[58px] rounded-[18px] shadow-xl flex items-center justify-center border border-white/25 transition hover:scale-105"
        style={{ background: 'linear-gradient(135deg, #063431 0%, #0F766E 55%, #14B8A6 100%)' }}
      >
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white dark:border-slate-900" />
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <line x1="20" y1="4" x2="20" y2="9" stroke="#99F6E4" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="3.5" r="2" fill="#5EEAD4" />
          <rect x="8" y="10" width="24" height="20" rx="7" fill="#FFFFFF" />
          <rect x="11" y="14" width="18" height="9" rx="4" fill="#0F2A3D" />
          <circle cx="16" cy="18.5" r="2.1" fill="#22D3EE" className="animate-eye-blink" />
          <circle cx="24" cy="18.5" r="2.1" fill="#22D3EE" className="animate-eye-blink" />
          <circle cx="12.5" cy="24.5" r="1.8" fill="#FDA4AF" opacity="0.85" />
          <circle cx="27.5" cy="24.5" r="1.8" fill="#FDA4AF" opacity="0.85" />
          <path d="M16 25.5 Q20 28.5 24 25.5" fill="none" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
