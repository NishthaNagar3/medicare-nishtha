import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, ErrorBanner, Modal, Skeleton, useToast } from '../../components/UI';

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
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Patients Directory</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Search hospital-wide patient profiles, allergy alerts, and visit counts</p>
      </div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients by name, email, or phone..." className="flex-1 px-3.5 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg text-sm" />
          <Button type="submit" variant="navy">Search</Button>
        </form>
        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={3} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA] dark:bg-teal-950/40 text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="p-2.5">Patient ID</th>
                  <th className="p-2.5">Name &amp; Contact</th>
                  <th className="p-2.5">Demographics</th>
                  <th className="p-2.5">Blood Group</th>
                  <th className="p-2.5">Allergy Alert</th>
                  <th className="p-2.5">Total Visits</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {list.map((p) => {
                  const hasAllergy = p.allergies && p.allergies.toLowerCase() !== 'none';
                  return (
                    <tr key={p.id}>
                      <td className="p-2.5 font-mono font-semibold text-[#0F766E] dark:text-[#14B8A6]">#PAT-{p.id}</td>
                      <td className="p-2.5 font-semibold">
                        {p.name}
                        <div className="text-slate-400 font-normal">{p.email} • {p.phone || '-'}</div>
                      </td>
                      <td className="p-2.5">{p.age || '-'}y / {p.gender || '-'}</td>
                      <td className="p-2.5 font-semibold">{p.blood_group || '-'}</td>
                      <td className="p-2.5">
                        {hasAllergy ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold">
                            ⚠ {p.allergies}
                          </span>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="p-2.5 font-bold">{p.total_visits ?? 0}</td>
                      <td className="p-2.5 flex gap-3">
                        <button onClick={() => setEditPat({ ...p })} className="font-semibold hover:underline">Edit</button>
                        <button onClick={() => toggleActive(p.user_id)} className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">
                          {p.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={!!editPat} onClose={() => setEditPat(null)} title={editPat ? `Edit Patient #PAT-${editPat.id}` : ''}>
        {editPat && (
          <form onSubmit={saveEdit} className="space-y-3 text-sm">
            <input value={editPat.name || ''} onChange={(e) => setEditPat({ ...editPat, name: e.target.value })} placeholder="Name" required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <input value={editPat.phone || ''} onChange={(e) => setEditPat({ ...editPat, phone: e.target.value })} placeholder="Phone" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <input type="number" min={0} value={editPat.age || ''} onChange={(e) => setEditPat({ ...editPat, age: e.target.value })} placeholder="Age" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <input value={editPat.blood_group || ''} onChange={(e) => setEditPat({ ...editPat, blood_group: e.target.value })} placeholder="Blood Group" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <input value={editPat.allergies || ''} onChange={(e) => setEditPat({ ...editPat, allergies: e.target.value })} placeholder="Allergies" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditPat(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
