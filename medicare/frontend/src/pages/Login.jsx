import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ROLE_HOME, useAuth } from '../context/AuthContext';
import { useToast } from '../components/UI';

const ROLES = [
  { role: 'PATIENT', title: 'Patient', icon: '🧑', email: 'priya@medicare.in', pw: 'patient123' },
  { role: 'DOCTOR', title: 'Doctor', icon: '🩺', email: 'dr.rao@medicare.in', pw: 'doctor123' },
  { role: 'ADMIN', title: 'Admin', icon: '🛡️', email: 'admin@medicare.in', pw: 'admin123' },
  { role: 'PHARMACIST', title: 'Pharmacist', icon: '💊', email: 'pharma@medicare.in', pw: 'pharma123' }
];

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: { role: 'PATIENT', email: '', password: '' }
  });

  const onSubmit = async (values) => {
    setErr('');
    setLoading(true);
    try {
      const user = await login(values.email, values.password);
      toast(`Welcome back, ${user.name}`);
      navigate(ROLE_HOME[user.role] || '/');
    } catch (e) {
      setErr(e.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (r) => {
    setValue('email', r.email);
    setValue('password', r.pw);
    setValue('role', r.role);
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="bg-[#0F766E] text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="text-xl font-bold tracking-tight">+ MediCare</div>
          <h1 className="text-3xl lg:text-4xl font-bold mt-10 leading-tight">Your health, organised.</h1>
          <p className="text-teal-100 mt-3 text-sm max-w-md">
            Appointments, prescriptions &amp; medicines in one place.
          </p>
        </div>

        <div className="space-y-3 mt-8 max-w-md">
          {ROLES.map((r) => (
            <button
              type="button"
              key={r.role}
              onClick={() => fillDemo(r)}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-white text-slate-800 hover:bg-[#F0FDFA] shadow-sm transition text-left"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#F0FDFA] flex items-center justify-center text-base">{r.icon}</span>
                <span className="text-sm font-semibold">{r.title}</span>
              </div>
              <span className="text-slate-400 font-bold">&gt;</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#F1F5F9] flex items-center justify-center p-6 lg:p-12">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-8 w-full max-w-md">
          <h2 className="text-2xl font-bold text-slate-800">Welcome back</h2>
          <p className="text-sm text-slate-500 mt-1">Sign in to continue to MediCare</p>

          {err && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{err}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email address</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0F766E]"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-600">Password</label>
                <button
                  type="button"
                  onClick={() => toast('Password reset link sent (demo)', 'info')}
                  className="text-xs text-[#0F766E] font-medium hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                {...register('password', { required: 'Password is required' })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0F766E]"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
              <select
                {...register('role')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0F766E]"
              >
                <option value="PATIENT">Patient</option>
                <option value="DOCTOR">Doctor</option>
                <option value="ADMIN">Admin</option>
                <option value="PHARMACIST">Pharmacist</option>
              </select>
            </div>

            <button
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white font-semibold text-sm disabled:opacity-60 transition"
            >
              {loading ? 'Signing in...' : 'Sign In ->'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-4">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#0F766E] font-semibold hover:underline">
              Register
            </Link>
          </p>

          <div className="mt-5 p-3.5 rounded-xl bg-[#F0FDFA] border border-teal-100 text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-[#0F766E]">Demo accounts</div>
            <div>Patient: priya@medicare.in / patient123</div>
            <div>Doctor: dr.rao@medicare.in / doctor123</div>
            <div>Pharmacist: pharma@medicare.in / pharma123</div>
            <div>Admin: admin@medicare.in / admin123</div>
          </div>
        </div>
      </div>
    </div>
  );
}
