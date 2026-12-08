import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, DataTable, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function DoctorAppointments() {
  const { toast } = useToast();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/appointments', { params: { search } })
      .then((r) => setList(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load appointments'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast(`Marked ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  const columns = [
    { key: 'id', label: 'ID', render: (r) => `#${r.id}` },
    { key: 'patient_name', label: 'Patient', render: (r) => <span className="font-semibold text-slate-800">{r.patient_name}</span> },
    { key: 'appointment_date', label: 'Date & Slot', render: (r) => `${r.appointment_date} ${r.slot_time}` },
    { key: 'reason', label: 'Reason', render: (r) => r.reason || '-' },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        r.status === 'CONFIRMED' ? (
          <div className="flex gap-2">
            <button onClick={() => markStatus(r.id, 'COMPLETED')} className="text-[#0F766E] font-semibold">Complete</button>
            <button onClick={() => markStatus(r.id, 'NO_SHOW')} className="text-red-600 font-semibold">No-show</button>
          </div>
        ) : (
          <span className="text-slate-400">-</span>
        )
    }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Appointments</h1>
        <p className="text-sm text-slate-500">All scheduled and historical patient consultations</p>
      </div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 mb-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient or reason..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit">Search</Button>
        </form>
        {err && <ErrorBanner message={err} onRetry={load} />}
        {loading ? <Skeleton rows={3} /> : <DataTable columns={columns} rows={list} emptyTitle="No appointments found" />}
      </Card>
    </div>
  );
}
