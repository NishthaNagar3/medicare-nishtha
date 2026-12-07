import { useEffect, useState } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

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
          weekly_off: r.data.profile?.weekly_off || 'Sunday'
        });
      })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load profile'));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/me', form);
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
      <h1 className="text-2xl font-bold text-[#0F2A3D]">My Profile</h1>

      <Card>
        <form onSubmit={saveProfile} className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Name</label>
            <input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone (10 digits)</label>
            <input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
          </div>

          {me.role === 'PATIENT' && (
            <>
              <div>
                <label className="block text-xs font-semibold mb-1">Age</label>
                <input type="number" value={form.age || ''} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Blood Group</label>
                <input value={form.blood_group || ''} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Address</label>
                <input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Allergies</label>
                <input value={form.allergies || ''} onChange={(e) => setForm({ ...form, allergies: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Emergency Contact</label>
                <input value={form.emergency_contact || ''} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>
            </>
          )}

          {me.role === 'DOCTOR' && (
            <>
              <div>
                <label className="block text-xs font-semibold mb-1">Weekly Off</label>
                <input value={form.weekly_off || ''} onChange={(e) => setForm({ ...form, weekly_off: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Bio</label>
                <textarea rows={3} value={form.bio || ''} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full px-3 py-2 rounded-lg border text-sm" />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <button className="px-5 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">Save Changes</button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="text-base font-bold text-[#0F2A3D] mb-3">Change Password</h2>
        <form onSubmit={changePw} className="grid sm:grid-cols-2 gap-4">
          <input
            type="password"
            placeholder="Current Password"
            value={pw.currentPassword}
            onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
            required
            className="px-3 py-2 rounded-lg border text-sm"
          />
          <input
            type="password"
            placeholder="New Password (min 6 chars)"
            value={pw.newPassword}
            onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
            required
            minLength={6}
            className="px-3 py-2 rounded-lg border text-sm"
          />
          <div className="sm:col-span-2">
            <button className="px-5 py-2 rounded-lg bg-[#0F2A3D] text-white text-sm font-semibold">Update Password</button>
          </div>
        </form>
      </Card>
    </div>
  );
}
