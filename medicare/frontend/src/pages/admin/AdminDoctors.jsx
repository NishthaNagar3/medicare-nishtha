import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

const BLANK_DOC = { name: '', email: '', phone: '', specialization: 'General Physician', qualifications: 'MBBS, MD', experience_years: 5, consultation_fee: 600 };
const BLANK_PHARMA = { name: '', email: '', phone: '', password: '' };

export default function AdminDoctors() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [pharmacists, setPharmacists] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(BLANK_DOC);
  const [pharmaForm, setPharmaForm] = useState(BLANK_PHARMA);
  const [editDoc, setEditDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    Promise.all([
      api.get('/admin/doctors', { params: { search } }),
      api.get('/admin/pharmacists')
    ])
      .then(([d, p]) => { setList(d.data.data || []); setPharmacists(p.data.data || []); })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load staff'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const addDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/doctors', form);
      toast('Doctor added');
      setForm(BLANK_DOC);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to add doctor', 'error');
    }
  };

  const addPharmacist = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/pharmacists', pharmaForm);
      toast('Pharmacist added');
      setPharmaForm(BLANK_PHARMA);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to add pharmacist', 'error');
    }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/doctors/${editDoc.id}`, editDoc);
      toast('Doctor updated');
      setEditDoc(null);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Update failed', 'error');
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
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Manage Doctors &amp; Staff</h1>
        <p className="text-sm text-slate-500">Add, edit, activate, or deactivate doctor and pharmacist accounts</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-bold text-slate-800 mb-3">Add New Doctor</h2>
          <form onSubmit={addDoctor} className="grid sm:grid-cols-2 gap-3 text-sm">
            <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Qualifications" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Fee (₹)" type="number" min={0} value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
            <div className="sm:col-span-2">
              <Button type="submit">Add Doctor +</Button>
            </div>
          </form>
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-slate-800 mb-3">Add New Pharmacist</h2>
          <form onSubmit={addPharmacist} className="grid sm:grid-cols-2 gap-3 text-sm">
            <input placeholder="Name" value={pharmaForm.name} onChange={(e) => setPharmaForm({ ...pharmaForm, name: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Email" type="email" value={pharmaForm.email} onChange={(e) => setPharmaForm({ ...pharmaForm, email: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Phone" value={pharmaForm.phone} onChange={(e) => setPharmaForm({ ...pharmaForm, phone: e.target.value })} className="px-3 py-2 border border-slate-200 rounded-lg" />
            <input placeholder="Password (min 6)" type="password" value={pharmaForm.password} onChange={(e) => setPharmaForm({ ...pharmaForm, password: e.target.value })} required minLength={6} className="px-3 py-2 border border-slate-200 rounded-lg" />
            <div className="sm:col-span-2">
              <Button type="submit">Add Pharmacist +</Button>
            </div>
          </form>
        </Card>
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search doctors..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit" variant="navy">Search</Button>
        </form>
        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={3} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA] text-slate-700">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Specialization</th>
                  <th className="p-2.5">Fee</th>
                  <th className="p-2.5">Rating</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((d) => (
                  <tr key={d.id}>
                    <td className="p-2.5 font-semibold text-slate-800">{d.name}<div className="text-slate-400 font-normal">{d.email}</div></td>
                    <td className="p-2.5">{d.specialization}</td>
                    <td className="p-2.5">₹{d.consultation_fee}</td>
                    <td className="p-2.5">★ {d.rating}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${d.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {d.is_active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="p-2.5 flex gap-3">
                      <button onClick={() => setEditDoc({ ...d })} className="text-slate-700 font-semibold hover:underline">Edit</button>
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

      <Card>
        <h2 className="text-sm font-bold text-slate-800 mb-3">Pharmacists ({pharmacists.length})</h2>
        <div className="divide-y divide-slate-100 text-xs">
          {pharmacists.map((p) => (
            <div key={p.id} className="py-2.5 flex justify-between items-center">
              <div>
                <span className="font-semibold text-slate-800">{p.name}</span> • <span className="text-slate-500">{p.email}</span>
              </div>
              <button onClick={() => toggleActive(p.id)} className="text-[#0F766E] font-semibold hover:underline">
                {p.is_active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          ))}
        </div>
      </Card>

      {editDoc && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md space-y-3">
            <h3 className="text-lg font-bold text-slate-800">Edit Doctor #{editDoc.id}</h3>
            <form onSubmit={saveEdit} className="space-y-3 text-sm">
              <input value={editDoc.name || ''} onChange={(e) => setEditDoc({ ...editDoc, name: e.target.value })} placeholder="Name" required className="w-full px-3 py-2 border rounded-lg" />
              <input value={editDoc.specialization || ''} onChange={(e) => setEditDoc({ ...editDoc, specialization: e.target.value })} placeholder="Specialization" required className="w-full px-3 py-2 border rounded-lg" />
              <input value={editDoc.qualifications || ''} onChange={(e) => setEditDoc({ ...editDoc, qualifications: e.target.value })} placeholder="Qualifications" required className="w-full px-3 py-2 border rounded-lg" />
              <input type="number" min={0} value={editDoc.consultation_fee || 0} onChange={(e) => setEditDoc({ ...editDoc, consultation_fee: Number(e.target.value) })} placeholder="Fee" required className="w-full px-3 py-2 border rounded-lg" />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setEditDoc(null)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
