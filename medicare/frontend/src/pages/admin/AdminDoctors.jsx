import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

const BLANK = { name: '', email: '', phone: '', specialization: 'General Physician', qualifications: 'MBBS, MD', experience_years: 5, consultation_fee: 600 };

export default function AdminDoctors() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(BLANK);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/admin/doctors', { params: { search } })
      .then((r) => setList(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load doctors'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const addDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/doctors', form);
      toast('Doctor added');
      setForm(BLANK);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to add doctor', 'error');
    }
  };

  const toggleActive = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      toast('Account status updated');
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#0F2A3D]">Manage Doctors</h1>

      <Card>
        <h2 className="text-sm font-bold text-[#0F2A3D] mb-3">Add New Doctor</h2>
        <form onSubmit={addDoctor} className="grid sm:grid-cols-3 gap-3 text-sm">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="px-3 py-2 border rounded-lg" />
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="px-3 py-2 border rounded-lg" />
          <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 border rounded-lg" />
          <input placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required className="px-3 py-2 border rounded-lg" />
          <input placeholder="Qualifications" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} required className="px-3 py-2 border rounded-lg" />
          <input placeholder="Fee (₹)" type="number" value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} required className="px-3 py-2 border rounded-lg" />
          <div className="sm:col-span-3">
            <button className="px-5 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">Add Doctor</button>
          </div>
        </form>
      </Card>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search doctors..." className="flex-1 px-3 py-2 border rounded-lg text-sm" />
          <button className="px-4 py-2 rounded-lg bg-[#0F2A3D] text-white text-xs font-semibold">Search</button>
        </form>
        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={3} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA]">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Specialization</th>
                  <th className="p-2.5">Fee</th>
                  <th className="p-2.5">Rating</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((d) => (
                  <tr key={d.id}>
                    <td className="p-2.5 font-semibold">{d.name}<div className="text-slate-400 font-normal">{d.email}</div></td>
                    <td className="p-2.5">{d.specialization}</td>
                    <td className="p-2.5">₹{d.consultation_fee}</td>
                    <td className="p-2.5">★ {d.rating}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${d.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {d.is_active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="p-2.5">
                      <button onClick={() => toggleActive(d.user_id)} className="text-[#0F766E] font-semibold hover:underline">
                        {d.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
