import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

export default function AdminPatients() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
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
      <h1 className="text-2xl font-bold text-[#0F2A3D]">Manage Patients</h1>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients by name, email, or phone..." className="flex-1 px-3 py-2 border rounded-lg text-sm" />
          <button className="px-4 py-2 rounded-lg bg-[#0F2A3D] text-white text-xs font-semibold">Search</button>
        </form>
        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={3} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA]">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Phone</th>
                  <th className="p-2.5">Age / Gender</th>
                  <th className="p-2.5">Blood</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((p) => (
                  <tr key={p.id}>
                    <td className="p-2.5 font-semibold">{p.name}<div className="text-slate-400 font-normal">{p.email}</div></td>
                    <td className="p-2.5">{p.phone}</td>
                    <td className="p-2.5">{p.age || '-'} / {p.gender || '-'}</td>
                    <td className="p-2.5">{p.blood_group || '-'}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${p.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {p.is_active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="p-2.5">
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
    </div>
  );
}
