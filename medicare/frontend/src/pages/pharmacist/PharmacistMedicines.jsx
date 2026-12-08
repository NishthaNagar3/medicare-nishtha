import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

const BLANK = { name: '', category: '', description: '', price: '', stock: '', expiry_date: '' };

export default function PharmacistMedicines() {
  const { toast } = useToast();
  const [meds, setMeds] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/medicines', { params: { search, limit: 100 } })
      .then((r) => setMeds(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load medicines'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/medicines/${editing}`, form);
        toast('Medicine updated');
      } else {
        await api.post('/medicines', form);
        toast('Medicine added');
      }
      setEditing(null);
      setForm(BLANK);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Save failed', 'error');
    }
  };

  const softDelete = async (id) => {
    try {
      await api.delete(`/medicines/${id}`);
      toast('Medicine soft-deleted');
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Medicines Inventory</h1>
        <p className="text-sm text-slate-500">Add, update, and monitor stock and expiry alerts</p>
      </div>

      <Card>
        <h2 className="text-sm font-bold text-slate-800 mb-3">{editing ? `Edit Medicine #${editing}` : 'Add New Medicine'}</h2>
        <form onSubmit={save} className="grid sm:grid-cols-3 gap-3 text-sm">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
          <input placeholder="Price (₹)" type="number" min={0} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
          <input placeholder="Stock" type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
          <input type="date" value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} required className="px-3 py-2 border border-slate-200 rounded-lg" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-3 py-2 border border-slate-200 rounded-lg" />
          <div className="sm:col-span-3 flex gap-2">
            <Button type="submit">{editing ? 'Update Medicine' : 'Add Medicine +'}</Button>
            {editing && <Button type="button" variant="secondary" onClick={() => { setEditing(null); setForm(BLANK); }}>Cancel</Button>}
          </div>
        </form>
      </Card>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search inventory..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit" variant="navy">Search</Button>
        </form>

        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={4} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA] text-slate-700">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Price</th>
                  <th className="p-2.5">Stock</th>
                  <th className="p-2.5">Expiry</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {meds.map((m) => (
                  <tr key={m.id}>
                    <td className="p-2.5 font-semibold text-slate-800">{m.name}</td>
                    <td className="p-2.5">{m.category}</td>
                    <td className="p-2.5">₹{m.price}</td>
                    <td className="p-2.5 font-bold">{m.stock}</td>
                    <td className="p-2.5">{m.expiry_date}</td>
                    <td className="p-2.5 space-x-1">
                      {m.expired && <StatusPill status="EXPIRED" />}
                      {m.out_of_stock && <StatusPill status="OUT_OF_STOCK" />}
                      {m.low_stock && !m.expired && <StatusPill status="LOW_STOCK" />}
                      {!m.expired && !m.out_of_stock && !m.low_stock && <StatusPill status="IN_STOCK" />}
                    </td>
                    <td className="p-2.5 flex gap-3">
                      <button onClick={() => { setEditing(m.id); setForm({ name: m.name, category: m.category, description: m.description || '', price: m.price, stock: m.stock, expiry_date: m.expiry_date }); }} className="text-[#0F766E] font-semibold hover:underline">Edit</button>
                      <button onClick={() => softDelete(m.id)} className="text-red-600 font-semibold hover:underline">Delete</button>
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
