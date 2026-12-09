import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ROLE_HOME, useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/UI';

const ROLES = [
  { role: 'PATIENT', title: 'Patient', desc: 'Appointments, e-Rx, lab reports & pharmacy', email: 'priya@medicare.in', pw: 'patient123' },
  { role: 'DOCTOR', title: 'Doctor', desc: 'Consultations, clinical notes & digital Rx', email: 'dr.rao@medicare.in', pw: 'doctor123' },
  { role: 'ADMIN', title: 'Admin', desc: 'Hospital operations, rosters & analytics', email: 'admin@medicare.in', pw: 'admin123' },
  { role: 'PHARMACIST', title: 'Pharmacist', desc: 'Prescription dispensing & inventory stock', email: 'pharma@medicare.in', pw: 'pharma123' }
];

const SunIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
  </svg>
);

const MoonIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
  </svg>
);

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

  useEffect(() => {
    const onFillDemo = (e) => {
      const target = ROLES.find((r) => r.role === e.detail?.role);
      if (target) selectRole(target);
    };
    window.addEventListener('medicare:fill-demo', onFillDemo);
    return () => window.removeEventListener('medicare:fill-demo', onFillDemo);
  }, []);

  const handleToggleTheme = () => {
    const nextIsDark = !dark;
    toggleTheme();
    toast(nextIsDark ? 'Dark clinical theme enabled' : 'Light clinical theme enabled');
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
        toast(`Welcome back, ${user.name}`);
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
    <div className="min-h-screen relative z-10 flex flex-col lg:flex-row">
      <div
        className="lg:w-[46%] text-white px-7 py-8 lg:px-11 lg:py-9 flex flex-col justify-between shrink-0 shadow-2xl"
        style={{ background: 'linear-gradient(155deg, #063431 0%, #094b45 48%, #0F766E 100%)' }}
      >
        <div>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-sm">
                <svg className="w-6 h-6 text-[#5EEAD4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span className="text-xl font-bold tracking-tight text-white">MediCare</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-semibold uppercase tracking-wider text-teal-100">
                Enterprise Health OS
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleTheme}
              className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center text-teal-50 transition"
              title="Toggle Light / Dark theme"
              aria-label="Toggle Light / Dark theme"
            >
              {dark ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>

          <h1 className="text-3xl lg:text-[42px] font-bold mt-9 leading-[1.12] tracking-tight">
            Your health,
            <br />
            organised.
          </h1>
          <p className="text-teal-100/85 mt-3 text-sm leading-relaxed max-w-md">
            Appointments, e-prescriptions, diagnostic lab reports &amp; atomic pharmacy dispensing unified in one real-time clinical workspace.
          </p>
        </div>

        <div className="space-y-2.5 my-8">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-teal-200/80 mb-1">
            <span>Select Workspace Role</span>
            <span className="normal-case tracking-normal font-medium text-teal-200/75">Click to autofill &amp; sync</span>
          </div>
          {ROLES.map((r) => {
            const active = selectedRole === r.role && mode === 'login';
            return (
              <button
                type="button"
                key={r.role}
                onClick={() => selectRole(r)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition text-left border ${
                  active
                    ? 'bg-white text-slate-900 border-white shadow-lg'
                    : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                }`}
              >
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{r.title}</span>
                    {active && (
                      <span className="px-2 py-0.5 rounded-full bg-teal-100 text-[#0F766E] text-[9px] font-bold uppercase tracking-wide">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className={`text-[11px] mt-0.5 truncate ${active ? 'text-slate-500' : 'text-teal-100/80'}`}>
                    {r.desc}
                  </div>
                </div>
                <svg
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#0F766E]' : 'text-teal-200'}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-white/15 text-[11px] text-teal-100">
          <span className="inline-flex items-center gap-1.5 font-medium text-teal-100/95">
            <svg className="w-4 h-4 text-[#5EEAD4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
            HIPAA &amp; ISO 27001 Encrypted
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Clinical Gateway
          </span>
        </div>
      </div>

      <div className="lg:w-[54%] flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-[460px] glass-login-panel rounded-2xl p-7 lg:p-8 shadow-2xl">
          <div className="flex items-start justify-between gap-2 mb-5">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {mode === 'login' ? 'Welcome back' : 'Register Patient'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {mode === 'login' ? 'Sign in to continue to MediCare' : 'Create a patient portal account'}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#F0FDFA] dark:bg-teal-500/20 border border-teal-200 dark:border-teal-400/30 text-[#0F766E] dark:text-[#14B8A6] text-[11px] font-bold shrink-0">
              • {activeRoleObj.title}
            </span>
          </div>

          {mode === 'login' && (
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#08161E]/85 border border-transparent dark:border-teal-400/20 mb-5">
              {ROLES.map((r) => (
                <button
                  type="button"
                  key={r.role}
                  onClick={() => selectRole(r)}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                    selectedRole === r.role
                      ? 'bg-[#0F766E] dark:bg-teal-500/20 text-white dark:text-[#5EEAD4] shadow-sm border border-transparent dark:border-teal-400/30'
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
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Phone (10 digits)</label>
                  <input
                    {...register('phone', {
                      required: mode === 'register' ? 'Phone is required' : false,
                      pattern: mode === 'register' ? { value: /^\d{10}$/, message: 'Must be 10 digits' } : undefined
                    })}
                    placeholder="9822200001"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email address</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                placeholder="you@medicare.in"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#0F766E]"
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline"
                  >
                    {showPw ? 'Hide' : 'Show / Hide'}
                  </button>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => toast('Password reset instructions sent (demo)', 'info')}
                      className="text-xs text-slate-500 dark:text-slate-400 hover:text-[#0F766E] dark:hover:text-[#14B8A6]"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
              </div>
              <input
                type={showPw ? 'text' : 'password'}
                {...register('password', {
                  required: 'Password is required',
                  minLength: mode === 'register' ? { value: 6, message: 'Min 6 characters' } : undefined
                })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#0F766E]"
              />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>

            <button
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D5D56] dark:bg-[#0F766E] dark:hover:bg-[#14B8A6] text-white font-semibold text-sm disabled:opacity-60 transition shadow-sm"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'register'
                ? 'Create Patient Account →'
                : `Sign In to ${activeRoleObj.title} Portal →`}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); setSelectedRole('PATIENT'); setErr(''); }}
                  className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setErr(''); }}
                  className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          <div className="mt-5 p-3.5 rounded-xl bg-[#F0FDFA]/85 dark:bg-[#081E27]/85 border border-teal-200/70 dark:border-teal-400/20 space-y-1.5">
            <div className="text-[10px] font-bold text-[#0F766E] dark:text-[#5EEAD4] uppercase tracking-wider">
              Demo Accounts (Click to Autofill)
            </div>
            <div className="space-y-1">
              {ROLES.map((r) => (
                <button
                  type="button"
                  key={r.role}
                  onClick={() => selectRole(r)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-white/80 dark:hover:bg-[#113340] text-[11px] transition text-left"
                >
                  <span>
                    <span className="font-bold text-slate-800 dark:text-teal-200">{r.title}:</span>{' '}
                    <span className="text-slate-600 dark:text-slate-300 font-mono">{r.email} / {r.pw}</span>
                  </span>
                  <span className="text-[#0F766E] dark:text-[#14B8A6] font-semibold shrink-0 ml-2">Use →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
