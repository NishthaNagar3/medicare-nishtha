import { useEffect, useState } from 'react';
import api, { apiBase } from '../../api/client';
import { Button, Card, DataTable, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function DoctorLabs() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/lab-bookings', { params: { search } })
      .then((r) => setList(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load lab orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openReport = async (id) => {
    try {
      const token = localStorage.getItem('medicare_token');
      const res = await fetch(`${apiBase}/lab-bookings/${id}/report`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      window.open(URL.createObjectURL(blob), '_blank');
    } catch {
      toast('Unable to load report', 'error');
    }
  };

  const columns = [
    { key: 'id', label: 'ID', render: (r) => `#${r.id}` },
    { key: 'patient_name', label: 'Patient', render: (r) => <span className="font-semibold text-slate-800">{r.patient_name}</span> },
    { key: 'test_name', label: 'Lab Test' },
    { key: 'booking_date', label: 'Date' },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
    {
      key: 'report',
      label: 'Report',
      render: (r) =>
        r.status === 'REPORT_READY' ? (
          <button onClick={() => openReport(r.id)} className="text-[#0F766E] font-semibold hover:underline">View PDF</button>
        ) : (
          <span className="text-slate-400">Pending</span>
        )
    }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Lab Orders</h1>
        <p className="text-sm text-slate-500">Diagnostic tests you ordered for patients</p>
      </div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search test or patient..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit">Search</Button>
        </form>
        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={3} /> : <DataTable columns={columns} rows={list} emptyTitle="No lab orders found" />}
      </Card>
    </div>
  );
}
