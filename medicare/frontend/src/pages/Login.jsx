import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ROLE_HOME, useAuth } from '../context/AuthContext';
import { useToast } from '../components/UI';

const ROLES = [
  { title: 'Patient', email: 'priya@medicare.in', pw: 'patient123', desc: 'Book doctors, view Rx & order meds' },
  { title: 'Doctor', email: 'dr.rao@medicare.in', pw: 'doctor123', desc: 'Manage queue, write Rx & order labs' },
  { title: 'Pharmacist', email: 'pharma@medicare.in', pw: 'pharma123', desc: 'Inventory, orders & lab reports' },
  { title: 'Admin', email: 'admin@medicare.in', pw: 'admin123', desc: 'Hospital KPIs, doctors & analytics' }
];

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async (values) => {
    setErr('');
    setLoading(true);
    try {
      const user = await login(values.email, values.password);
      toast(`Welcome back, ${user.name}`);
      navigate(ROLE_HOME[user.role] || '/');
    } catch (e) {
      setErr(e.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (r) => {
    setValue('email', r.email);
    setValue('password', r.pw);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="bg-[#0F766E] text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="text-2xl font-bold tracking-tight">MediCare</div>
          <h1 className="text-3xl lg:text-4xl font-bold mt-10 leading-tight">Your health, organised.</h1>
          <p className="text-teal-100 mt-3 text-sm max-w-md">
            Unified hospital appointments, digital prescriptions, diagnostic labs, and pharmacy fulfillment in one workspace.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 mt-8">
          {ROLES.map((r) => (
            <button
              type="button"
              key={r.title}
              onClick={() => fillDemo(r)}
              className="text-left p-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition"
            >
              <div className="text-sm font-semibold">{r.title}</div>
              <div className="text-xs text-teal-100 mt-1">{r.desc}</div>
              <div className="text-[11px] text-teal-200 mt-2 font-mono">{r.email}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#F1F5F9] flex items-center justify-center p-6 lg:p-12">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 w-full max-w-md">
          <h2 className="text-2xl font-bold text-[#0F2A3D]">Sign in to MediCare</h2>
          <p className="text-sm text-slate-500 mt-1">Click a role card on the left to autofill demo credentials.</p>

          {err && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{err}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F766E]"
                placeholder="you@medicare.in"
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-600">Password</label>
                <button
                  type="button"
                  onClick={() => toast('Password reset instructions sent (demo)', 'info')}
                  className="text-xs text-[#0F766E] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                {...register('password', { required: 'Password is required' })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F766E]"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
            </div>

            <button
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white font-semibold text-sm disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 p-3 rounded-lg bg-[#F0FDFA] text-xs text-[#0F2A3D] space-y-1">
            <div className="font-semibold text-[#0F766E]">Demo Accounts</div>
            <div>Patient: priya@medicare.in / patient123</div>
            <div>Doctor: dr.rao@medicare.in / doctor123</div>
            <div>Pharmacist: pharma@medicare.in / pharma123</div>
            <div>Admin: admin@medicare.in / admin123</div>
          </div>

          <p className="text-center text-sm text-slate-600 mt-5">
            New patient?{' '}
            <Link to="/register" className="text-[#0F766E] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
