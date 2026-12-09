import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, ErrorBanner, Modal, Skeleton, StatusPill, useToast } from '../../components/UI';

const BLANK = { name: '', category: '', description: '', price: '', stock: '', expiry_date: '' };
const FILTERS = ['All', 'In Stock', 'Low Stock', 'Out / Expired'];

export default function PharmacistMedicines() {
  const { toast } = useToast();
  const [meds, setMeds] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [form, setForm] = useState(BLANK);
  const [editMed, setEditMed] = useState(null);

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/medicines', { params: { search, limit: 100 } })
      .then((r) => setMeds(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load medicines'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const addMed = async (e) => {
    e.preventDefault();
    try {
      await api.post('/medicines', form);
      toast('Medicine added');
      setForm(BLANK);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Save failed', 'error');
    }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const { data: updated } = await api.put(`/medicines/${editMed.id}`, editMed);
      toast(`Updated ${updated.name} (${updated.stock} units in stock)`);
      setEditMed(null);
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Update failed', 'error');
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

  const filtered = meds.filter((m) => {
    if (filter === 'In Stock') return !m.expired && !m.out_of_stock && !m.low_stock;
    if (filter === 'Low Stock') return !m.expired && m.low_stock;
    if (filter === 'Out / Expired') return m.expired || m.out_of_stock;
    return true;
  });

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['ID', 'Name', 'Category', 'Price', 'Stock', 'Expiry', 'Status'].join(',')];
    for (const m of filtered) {
      const st = m.expired ? 'Expired' : m.out_of_stock ? 'Out of Stock' : m.low_stock ? 'Low Stock' : 'In Stock';
      rows.push([m.id, m.name, m.category, m.price, m.stock, m.expiry_date, st].map(esc).join(','));
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medicines-inventory.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const onBot = (e) => {
      if (e.detail?.action === 'filter_out_expired') setFilter('Out / Expired');
      else if (e.detail?.action === 'export_inventory_csv') exportCsv();
    };
    window.addEventListener('medicare:bot-action', onBot);
    return () => window.removeEventListener('medicare:bot-action', onBot);
  }, [meds, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Medicines Inventory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Add, restock, export, and monitor expiry alerts</p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
      </div>

      <Card>
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Add New Medicine</h2>
        <form onSubmit={addMed} className="grid sm:grid-cols-3 gap-3 text-sm">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="px-3 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required className="px-3 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg" />
          <input placeholder="Price (₹)" type="number" min={0} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="px-3 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg" />
          <input placeholder="Stock" type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required className="px-3 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg" />
          <input type="date" value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} required className="px-3 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-3 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg" />
          <div className="sm:col-span-3">
            <Button type="submit">Add Medicine +</Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search inventory..." className="flex-1 px-3.5 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg text-sm" />
          <Button type="submit" variant="navy">Search</Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                filter === f ? 'bg-[#0F766E] text-white' : 'bg-[#F0FDFA] dark:bg-teal-500/15 text-[#0F766E] dark:text-[#14B8A6]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={4} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA] dark:bg-teal-950/40 text-slate-700 dark:text-slate-200">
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
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td className="p-2.5 font-semibold">{m.name}</td>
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
                      <button onClick={() => setEditMed({ ...m })} className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">Edit</button>
                      <button onClick={() => softDelete(m.id)} className="text-red-600 font-semibold hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={!!editMed} onClose={() => setEditMed(null)} title={editMed ? `Edit Medicine — ${editMed.name}` : ''}>
        {editMed && (
          <form onSubmit={saveEdit} className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Medicine Name</label>
              <input value={editMed.name || ''} onChange={(e) => setEditMed({ ...editMed, name: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <input value={editMed.category || ''} onChange={(e) => setEditMed({ ...editMed, category: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Price (₹)</label>
                <input type="number" min={0} step="0.01" value={editMed.price} onChange={(e) => setEditMed({ ...editMed, price: Number(e.target.value) })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Stock</label>
                <input type="number" min={0} value={editMed.stock} onChange={(e) => setEditMed({ ...editMed, stock: Math.max(0, Number(e.target.value)) })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Expiry Date</label>
                <input type="date" value={editMed.expiry_date} onChange={(e) => setEditMed({ ...editMed, expiry_date: e.target.value })} required className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent" />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-500">Quick Restock:</span>
              <Button type="button" variant="secondary" onClick={() => setEditMed((m) => ({ ...m, stock: Number(m.stock) + 10 }))}>+10 Stock</Button>
              <Button type="button" variant="secondary" onClick={() => setEditMed((m) => ({ ...m, stock: Number(m.stock) + 50 }))}>+50 Stock</Button>
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <Button type="button" variant="secondary" onClick={() => setEditMed(null)}>Cancel</Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
