import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ROLE_HOME, useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/UI';

const ROLES = [
  { role: 'PATIENT', title: 'Patient', icon: '🧑', desc: 'Book slots, Rx & lab reports', email: 'priya@medicare.in', pw: 'patient123' },
  { role: 'DOCTOR', title: 'Doctor', icon: '🩺', desc: 'Daily queue, e-Rx & lab orders', email: 'dr.rao@medicare.in', pw: 'doctor123' },
  { role: 'ADMIN', title: 'Admin', icon: '🛡️', desc: 'Hospital KPIs, staff & analytics', email: 'admin@medicare.in', pw: 'admin123' },
  { role: 'PHARMACIST', title: 'Pharmacist', icon: '💊', desc: 'Dispensary stock & order fulfilment', email: 'pharma@medicare.in', pw: 'pharma123' }
];

export default function Login() {
  const { login, register: registerUser } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [selectedRole, setSelectedRole] = useState('PATIENT');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: { name: '', phone: '', email: '', password: '' }
  });

  const selectRole = (r) => {
    setSelectedRole(r.role);
    setMode('login');
    setErr('');
    setValue('email', r.email);
    setValue('password', r.pw);
  };

  const onSubmit = async (values) => {
    setErr('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const user = await registerUser({
          name: values.name,
          phone: values.phone,
          email: values.email,
          password: values.password
        });
        toast(`Welcome to MediCare, ${user.name}`);
        navigate(ROLE_HOME[user.role]);
      } else {
        const user = await login(values.email, values.password);
        toast(`Welcome back, ${user.name}`);
        navigate(ROLE_HOME[user.role] || '/');
      }
    } catch (e) {
      setErr(e.response?.data?.message || (mode === 'register' ? 'Registration failed' : 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  const activeRoleObj = ROLES.find((r) => r.role === selectedRole) || ROLES[0];

  return (
    <div className="min-h-screen relative z-10 flex items-center justify-center p-4 lg:p-8">
      <div className="w-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl border border-teal-900/15 dark:border-teal-400/20 flex flex-col lg:flex-row">
        <div
          className="lg:w-[46%] text-white p-8 lg:p-10 flex flex-col justify-between"
          style={{ background: 'linear-gradient(155deg, #063431 0%, #094b45 48%, #0F766E 100%)' }}
        >
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center font-bold text-lg text-[#5EEAD4]">+</span>
                <span className="text-lg font-bold tracking-tight">MediCare</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-semibold uppercase tracking-wider text-teal-100">
                  Enterprise Health OS
                </span>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold transition"
                title="Toggle Light / Dark theme"
              >
                {dark ? '☀️ Light' : '🌙 Dark'}
              </button>
            </div>

            <h1 className="text-3xl lg:text-4xl font-bold mt-8 leading-tight">Your health, organised.</h1>
            <p className="text-teal-100/90 mt-2 text-sm">
              Appointments, digital prescriptions, lab diagnostics &amp; pharmacy stock in one clinical gateway.
            </p>
          </div>

          <div className="space-y-2.5 my-7">
            {ROLES.map((r) => {
              const active = selectedRole === r.role && mode === 'login';
              return (
                <button
                  type="button"
                  key={r.role}
                  onClick={() => selectRole(r)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition text-left border ${
                    active
                      ? 'bg-white text-slate-900 border-white shadow-lg'
                      : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-lg flex items-center justify-center text-base ${active ? 'bg-[#F0FDFA]' : 'bg-white/15'}`}>
                      {r.icon}
                    </span>
                    <div>
                      <div className="text-sm font-bold">{r.title}</div>
                      <div className={`text-[11px] ${active ? 'text-slate-500' : 'text-teal-100/80'}`}>{r.desc}</div>
                    </div>
                  </div>
                  <span className={`font-bold ${active ? 'text-[#0F766E]' : 'text-teal-200'}`}>&gt;</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15 text-[11px] text-teal-100">
            <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-medium" title="Design target security posture">
              🔒 HIPAA &amp; ISO 27001 Ready Design
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Clinical Gateway
            </span>
          </div>
        </div>

        <div className="lg:w-[54%] glass-login-panel p-7 lg:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-5">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {mode === 'login' ? 'Welcome back' : 'Register Patient'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {mode === 'login' ? 'Sign in to continue to MediCare' : 'Create a patient portal account'}
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setMode('login'); setErr(''); }}
                className={`px-3 py-1.5 rounded-md transition ${mode === 'login' ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setSelectedRole('PATIENT'); setErr(''); }}
                className={`px-3 py-1.5 rounded-md transition ${mode === 'register' ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}
              >
                Register
              </button>
            </div>
          </div>

          {mode === 'login' && (
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 mb-5">
              {ROLES.map((r) => (
                <button
                  type="button"
                  key={r.role}
                  onClick={() => selectRole(r)}
                  className={`py-2 rounded-lg text-xs font-semibold transition ${
                    selectedRole === r.role
                      ? 'bg-[#0F766E] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {r.title}
                </button>
              ))}
            </div>
          )}

          {err && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-200 text-xs font-medium">
              {err}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            {mode === 'register' && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
                  <input
                    {...register('name', { required: mode === 'register' ? 'Full name is required' : false })}
                    placeholder="Priya Sharma"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                  {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Phone (10 digits)</label>
                  <input
                    {...register('phone', {
                      required: mode === 'register' ? 'Phone is required' : false,
                      pattern: mode === 'register' ? { value: /^\d{10}$/, message: 'Must be 10 digits' } : undefined
                    })}
                    placeholder="9822200001"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email address</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                placeholder="you@medicare.in"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#0F766E]"
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => toast('Password reset instructions sent (demo)', 'info')}
                    className="text-xs text-[#0F766E] dark:text-[#14B8A6] font-medium hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: mode === 'register' ? { value: 6, message: 'Min 6 characters' } : undefined
                  })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/70 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#0F766E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#0F766E]"
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
            </div>

            <button
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D5D56] dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] dark:text-slate-950 text-white font-semibold text-sm disabled:opacity-60 transition shadow-sm"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'register'
                ? 'Create Patient Account ->'
                : `Sign In as ${activeRoleObj.title} ->`}
            </button>
          </form>

          <div className="mt-5 p-3.5 rounded-xl bg-[#F0FDFA]/90 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-500/20 space-y-1.5">
            <div className="text-[11px] font-bold text-[#0F766E] dark:text-[#14B8A6] uppercase tracking-wider">
              One-Click Demo Accounts
            </div>
            <div className="grid sm:grid-cols-2 gap-1.5">
              {ROLES.map((r) => (
                <button
                  type="button"
                  key={r.role}
                  onClick={() => selectRole(r)}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 border border-teal-900/10 dark:border-teal-400/20 text-[11px] transition"
                >
                  <span className="font-bold text-slate-800 dark:text-white">{r.title}:</span>{' '}
                  <span className="text-slate-600 dark:text-slate-300 font-mono">{r.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
