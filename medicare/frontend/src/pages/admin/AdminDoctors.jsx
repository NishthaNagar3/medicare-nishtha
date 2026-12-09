import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, ErrorBanner, Modal, Skeleton, useToast } from '../../components/UI';

const BLANK_DOC = { name: '', email: '', phone: '', specialization: 'General Physician', qualifications: 'MBBS, MD', experience_years: 5, consultation_fee: 600 };
const BLANK_PHARMA = { name: '', email: '', phone: '', password: '' };

export default function AdminDoctors() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [pharmacists, setPharmacists] = useState([]);
  const [search, setSearch] = useState('');
  const [addDocOpen, setAddDocOpen] = useState(false);
  const [addPharmaOpen, setAddPharmaOpen] = useState(false);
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

  useEffect(() => {
    const onBot = (e) => {
      if (e.detail?.action === 'open_add_doctor') setAddDocOpen(true);
    };
    window.addEventListener('medicare:bot-action', onBot);
    return () => window.removeEventListener('medicare:bot-action', onBot);
  }, []);

  const addDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/doctors', form);
      toast('Doctor added');
      setForm(BLANK_DOC);
      setAddDocOpen(false);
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
      setAddPharmaOpen(false);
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

  const filteredPharmacists = pharmacists.filter((p) =>
    !search.trim() ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Doctors &amp; Staff</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Add, edit, activate, or deactivate doctors and pharmacists</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setAddDocOpen(true)}>+ Add Doctor</Button>
          <Button variant="secondary" onClick={() => setAddPharmaOpen(true)}>+ Add Pharmacist</Button>
        </div>
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search doctors or pharmacists by name, email, or specialization..." className="flex-1 px-3.5 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg text-sm" />
          <Button type="submit" variant="navy">Search</Button>
        </form>
      </Card>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Doctors Directory ({list.length})</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto pr-1 text-xs">
              {list.map((d) => (
                <div key={d.id} className="py-3 flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{d.name}</div>
                    <div className="text-[#0F766E] dark:text-[#14B8A6] font-semibold">{d.specialization} • ₹{d.consultation_fee} • ★ {d.rating}</div>
                    <div className="text-slate-500">{d.email}</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${d.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'}`}>
                      {d.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <button onClick={() => setEditDoc({ ...d })} className="font-semibold hover:underline">Edit</button>
                    <button onClick={() => toggleActive(d.user_id)} className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">
                      {d.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pharmacists Directory ({filteredPharmacists.length})</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto pr-1 text-xs">
              {filteredPharmacists.map((p) => (
                <div key={p.id} className="py-3 flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
                    <div className="text-slate-500">{p.email} • {p.phone || '-'}</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${p.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'}`}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <button onClick={() => toggleActive(p.id)} className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">
                      {p.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <Modal open={addDocOpen} onClose={() => setAddDocOpen(false)} title="Add New Doctor">
        <form onSubmit={addDoctor} className="space-y-3 text-sm">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Phone (10 digits)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Qualifications" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Consultation Fee (₹)" type="number" min={0} value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAddDocOpen(false)}>Cancel</Button>
            <Button type="submit">Create Doctor</Button>
          </div>
        </form>
      </Modal>

      <Modal open={addPharmaOpen} onClose={() => setAddPharmaOpen(false)} title="Add New Pharmacist">
        <form onSubmit={addPharmacist} className="space-y-3 text-sm">
          <input placeholder="Name" value={pharmaForm.name} onChange={(e) => setPharmaForm({ ...pharmaForm, name: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Email" type="email" value={pharmaForm.email} onChange={(e) => setPharmaForm({ ...pharmaForm, email: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Phone" value={pharmaForm.phone} onChange={(e) => setPharmaForm({ ...pharmaForm, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <input placeholder="Password (min 6)" type="password" value={pharmaForm.password} onChange={(e) => setPharmaForm({ ...pharmaForm, password: e.target.value })} required minLength={6} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAddPharmaOpen(false)}>Cancel</Button>
            <Button type="submit">Create Pharmacist</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editDoc} onClose={() => setEditDoc(null)} title={editDoc ? `Edit Doctor #${editDoc.id}` : ''}>
        {editDoc && (
          <form onSubmit={saveEdit} className="space-y-3 text-sm">
            <input value={editDoc.name || ''} onChange={(e) => setEditDoc({ ...editDoc, name: e.target.value })} placeholder="Name" required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <input value={editDoc.specialization || ''} onChange={(e) => setEditDoc({ ...editDoc, specialization: e.target.value })} placeholder="Specialization" required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <input value={editDoc.qualifications || ''} onChange={(e) => setEditDoc({ ...editDoc, qualifications: e.target.value })} placeholder="Qualifications" required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <input type="number" min={0} value={editDoc.consultation_fee || 0} onChange={(e) => setEditDoc({ ...editDoc, consultation_fee: Number(e.target.value) })} placeholder="Fee" required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditDoc(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
