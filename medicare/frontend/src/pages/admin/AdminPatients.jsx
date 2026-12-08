import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

export default function AdminPatients() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [editPat, setEditPat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/admin/patients', { params: { search } })
      .then((r) => setList(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load patients'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/patients/${editPat.id}`, editPat);
      toast('Patient updated');
      setEditPat(null);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Update failed', 'error');
    }
  };

  const toggleActive = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      toast('Patient status updated');
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Manage Patients</h1>
        <p className="text-sm text-slate-500">Search, edit, activate, or deactivate patient accounts</p>
      </div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients by name, email, or phone..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit" variant="navy">Search</Button>
        </form>
        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={3} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA] text-slate-700">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Phone</th>
                  <th className="p-2.5">Age / Gender</th>
                  <th className="p-2.5">Blood</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((p) => (
                  <tr key={p.id}>
                    <td className="p-2.5 font-semibold text-slate-800">{p.name}<div className="text-slate-400 font-normal">{p.email}</div></td>
                    <td className="p-2.5">{p.phone}</td>
                    <td className="p-2.5">{p.age || '-'} / {p.gender || '-'}</td>
                    <td className="p-2.5">{p.blood_group || '-'}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${p.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {p.is_active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="p-2.5 flex gap-3">
                      <button onClick={() => setEditPat({ ...p })} className="text-slate-700 font-semibold hover:underline">Edit</button>
                      <button onClick={() => toggleActive(p.user_id)} className="text-[#0F766E] font-semibold hover:underline">
                        {p.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editPat && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md space-y-3">
            <h3 className="text-lg font-bold text-slate-800">Edit Patient #{editPat.id}</h3>
            <form onSubmit={saveEdit} className="space-y-3 text-sm">
              <input value={editPat.name || ''} onChange={(e) => setEditPat({ ...editPat, name: e.target.value })} placeholder="Name" required className="w-full px-3 py-2 border rounded-lg" />
              <input value={editPat.phone || ''} onChange={(e) => setEditPat({ ...editPat, phone: e.target.value })} placeholder="Phone" className="w-full px-3 py-2 border rounded-lg" />
              <input type="number" min={0} value={editPat.age || ''} onChange={(e) => setEditPat({ ...editPat, age: e.target.value })} placeholder="Age" className="w-full px-3 py-2 border rounded-lg" />
              <input value={editPat.blood_group || ''} onChange={(e) => setEditPat({ ...editPat, blood_group: e.target.value })} placeholder="Blood Group" className="w-full px-3 py-2 border rounded-lg" />
              <input value={editPat.allergies || ''} onChange={(e) => setEditPat({ ...editPat, allergies: e.target.value })} placeholder="Allergies" className="w-full px-3 py-2 border rounded-lg" />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setEditPat(null)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
