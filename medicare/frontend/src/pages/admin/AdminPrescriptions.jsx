import { useEffect, useState } from 'react';
import api, { apiBase } from '../../api/client';
import { Button, Card, EmptyState, ErrorBanner, Skeleton, useToast } from '../../components/UI';

export default function AdminPrescriptions() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/prescriptions', { params: { search } })
      .then((r) => setList(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load prescriptions'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openPrint = async (id) => {
    try {
      const token = localStorage.getItem('medicare_token');
      const res = await fetch(`${apiBase}/prescriptions/${id}/print`, { headers: { Authorization: `Bearer ${token}` } });
      const html = await res.text();
      const w = window.open('', '_blank');
      if (w) { w.document.write(html); w.document.close(); }
    } catch {
      toast('Unable to print prescription', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">All Prescriptions</h1>
        <p className="text-sm text-slate-500">Hospital-wide prescriptions linked to visits and patients</p>
      </div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, doctor, or notes..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit">Search</Button>
        </form>
      </Card>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !list.length ? <EmptyState icon="📋" title="No prescriptions found" /> : (
        <div className="space-y-3">
          {list.map((rx) => (
            <Card key={rx.id} className="space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <div className="font-bold text-slate-800">#RX-{rx.id} • {rx.patient_name} ← {rx.doctor_name} ({rx.specialization})</div>
                  <div className="text-xs text-slate-500">Visit: {rx.appointment_date}</div>
                </div>
                <Button variant="secondary" onClick={() => openPrint(rx.id)}>Print PDF</Button>
              </div>
              <div className="text-xs text-slate-600">
                Medicines: {(rx.items || []).map((i) => `${i.medicine_name} (${i.dose}, ${i.frequency})`).join(' • ')}
              </div>
              {rx.notes && <div className="text-xs text-slate-500">Advice: {rx.notes}</div>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
