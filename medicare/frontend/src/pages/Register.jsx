import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ROLE_HOME, useAuth } from '../context/AuthContext';
import { useToast } from '../components/UI';

export default function Register() {
  const { register: registerUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (values) => {
    setErr('');
    setLoading(true);
    try {
      const user = await registerUser(values);
      toast('Account created');
      navigate(ROLE_HOME[user.role]);
    } catch (e) {
      setErr(e.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative z-10 flex items-center justify-center p-6">
      <div className="glass-login-panel rounded-2xl shadow-xl p-8 w-full max-w-lg">
        <div className="text-sm font-bold text-[#0F766E] dark:text-[#14B8A6]">+ MediCare</div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Create Patient Account</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Register to book appointments, view prescriptions, and order medicines.</p>

        {err && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{err}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
            <input {...register('name', { required: 'Name is required' })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email</label>
            <input
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' }
              })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Phone (10 digits)</label>
            <input
              {...register('phone', {
                required: 'Phone is required',
                pattern: { value: /^\d{10}$/, message: 'Phone must be 10 digits' }
              })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm"
            />
            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Password (min 6 chars)</label>
            <input
              type="password"
              {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm"
            />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Age</label>
            <input type="number" min={0} {...register('age')} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Gender</label>
            <select {...register('gender')} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm">
              <option value="">Select</option>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Blood Group</label>
            <input {...register('blood_group')} placeholder="O+" className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Allergies</label>
            <input {...register('allergies')} placeholder="None" className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
          </div>

          <button
            disabled={loading}
            className="sm:col-span-2 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D5D56] text-white font-semibold text-sm disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Register ->'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 dark:text-slate-300 mt-5">
          Already registered?{' '}
          <Link to="/login" className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
