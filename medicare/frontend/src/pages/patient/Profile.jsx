import { useEffect, useState } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

export default function Profile() {
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [me, setMe] = useState(null);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({});
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    api.get('/me')
      .then((r) => {
        setMe(r.data);
        setForm({
          name: r.data.name || '',
          phone: r.data.phone || '',
          age: r.data.profile?.age || '',
          gender: r.data.profile?.gender || '',
          blood_group: r.data.profile?.blood_group || '',
          address: r.data.profile?.address || '',
          allergies: r.data.profile?.allergies || '',
          emergency_contact: r.data.profile?.emergency_contact || '',
          bio: r.data.profile?.bio || '',
          weekly_off: r.data.profile?.weekly_off || 'Sunday',
          consultation_fee: r.data.profile?.consultation_fee || '',
          specialization: r.data.profile?.specialization || '',
          start: r.data.profile?.timings?.start || '09:00',
          end: r.data.profile?.timings?.end || '17:00',
          slot_minutes: r.data.profile?.timings?.slot_minutes || 30
        });
      })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load profile'));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        timings: me.role === 'DOCTOR' ? { start: form.start, end: form.end, slot_minutes: Number(form.slot_minutes) || 30 } : undefined
      };
      const { data } = await api.put('/me', payload);
      setUser((u) => {
        const next = { ...u, name: data.name, phone: data.phone };
        localStorage.setItem('medicare_user', JSON.stringify(next));
        return next;
      });
      toast('Profile updated');
    } catch (ex) {
      toast(ex.response?.data?.message || 'Update failed', 'error');
    }
  };

  const changePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/me/password', pw);
      toast('Password updated');
      setPw({ currentPassword: '', newPassword: '' });
    } catch (ex) {
      toast(ex.response?.data?.message || 'Password update failed', 'error');
    }
  };

  if (err) return <ErrorBanner message={err} />;
  if (!me) return <Skeleton rows={3} />;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile &amp; Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Manage your account details, clinical info, and password</p>
      </div>

      {me.role === 'PATIENT' && form.allergies && form.allergies.toLowerCase() !== 'none' && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-semibold">
          ⚠ Clinical Allergy Alert: {form.allergies} (automatically highlighted to doctors during consultations)
        </div>
      )}

      <Card>
        <form onSubmit={saveProfile} className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Name</label>
            <input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Phone (10 digits)</label>
            <input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
          </div>

          {me.role === 'PATIENT' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Age</label>
                <input type="number" min={0} value={form.age || ''} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Blood Group</label>
                <input value={form.blood_group || ''} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Address</label>
                <input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-amber-700 dark:text-amber-300 mb-1">Allergies (Clinical Alert)</label>
                <input value={form.allergies || ''} onChange={(e) => setForm({ ...form, allergies: e.target.value })} placeholder="e.g. Penicillin" className="w-full px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Emergency Contact</label>
                <input value={form.emergency_contact || ''} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
            </>
          )}

          {me.role === 'DOCTOR' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Specialization</label>
                <input value={form.specialization || ''} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Consultation Fee (₹)</label>
                <input type="number" min={0} value={form.consultation_fee || ''} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Shift Start</label>
                <input type="time" value={form.start || '09:00'} onChange={(e) => setForm({ ...form, start: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Shift End</label>
                <input type="time" value={form.end || '17:00'} onChange={(e) => setForm({ ...form, end: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Slot Minutes</label>
                <input type="number" min={10} max={120} value={form.slot_minutes || 30} onChange={(e) => setForm({ ...form, slot_minutes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Weekly Off</label>
                <select value={form.weekly_off || 'Sunday'} onChange={(e) => setForm({ ...form, weekly_off: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white dark:bg-[#08161E] text-sm">
                  {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Bio</label>
                <textarea rows={3} value={form.bio || ''} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Change Password</h2>
        <form onSubmit={changePw} className="grid sm:grid-cols-2 gap-4">
          <input
            type="password"
            placeholder="Current Password"
            value={pw.currentPassword}
            onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
            required
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm"
          />
          <input
            type="password"
            placeholder="New Password (min 6 chars)"
            value={pw.newPassword}
            onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
            required
            minLength={6}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm"
          />
          <div className="sm:col-span-2">
            <Button variant="navy" type="submit">Update Password</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
