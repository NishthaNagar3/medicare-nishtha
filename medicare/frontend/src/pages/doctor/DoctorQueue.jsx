import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Avatar, Button, Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function DoctorQueue() {
  const { toast } = useToast();
  const [queue, setQueue] = useState([]);
  const [meds, setMeds] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const [rxAppt, setRxAppt] = useState(null);
  const [medSearch, setMedSearch] = useState('');
  const [notes, setNotes] = useState('');
  const [rxItems, setRxItems] = useState([]);
  const [rxLabId, setRxLabId] = useState('');

  const [labAppt, setLabAppt] = useState(null);
  const [selectedLabId, setSelectedLabId] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/doctor/queue')
      .then((r) => setQueue(r.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load queue'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    api.get('/medicines', { params: { limit: 100 } }).then((r) => setMeds(r.data.data || [])).catch(() => {});
    api.get('/lab-tests', { params: { limit: 100 } }).then((r) => setLabTests(r.data.data || [])).catch(() => {});
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast(`Marked ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  const addMedRow = (m) => {
    if (rxItems.some((i) => i.medicine_id === m.id)) return;
    setRxItems([...rxItems, { medicine_id: m.id, name: m.name, dose: '500mg', frequency: 'Twice daily', duration: '5 days', quantity: 10 }]);
  };

  const submitRx = async (e) => {
    e.preventDefault();
    if (!rxItems.length) return toast('Add at least one medicine', 'error');
    try {
      await api.post('/prescriptions', { appointment_id: rxAppt.id, notes, items: rxItems });
      if (rxLabId) {
        await api.post('/lab-bookings', {
          lab_test_id: Number(rxLabId),
          patient_id: rxAppt.patient_id,
          booking_date: new Date().toISOString().slice(0, 10)
        });
      }
      toast(rxLabId ? 'Prescription saved & lab test ordered' : 'Prescription saved');
      setRxAppt(null);
      setRxItems([]);
      setNotes('');
      setRxLabId('');
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to save Rx', 'error');
    }
  };

  const submitLab = async (e) => {
    e.preventDefault();
    if (!selectedLabId) return;
    try {
      await api.post('/lab-bookings', {
        lab_test_id: Number(selectedLabId),
        patient_id: labAppt.patient_id,
        booking_date: new Date().toISOString().slice(0, 10)
      });
      toast('Lab test ordered for patient');
      setLabAppt(null);
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to order lab test', 'error');
    }
  };

  const filteredMeds = meds.filter((m) => m.name.toLowerCase().includes(medSearch.toLowerCase()));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Today&apos;s Patient Queue</h1>
        <p className="text-sm text-slate-500">Ordered by slot time • Complete visits, write prescriptions, and order lab tests</p>
      </div>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={4} /> : !queue.length ? (
        <EmptyState icon="🩺" title="No patients in today's queue" />
      ) : (
        <div className="space-y-3">
          {queue.map((q) => (
            <Card key={q.id} className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Avatar name={q.patient_name} variant="blue" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#0F766E] text-xs font-bold">{q.slot_time}</span>
                    <span className="font-bold text-slate-800">{q.patient_name}</span>
                    <StatusPill status={q.status} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {q.age || '-'}y • {q.gender || '-'} • Blood: {q.blood_group || '-'} • Allergies: {q.allergies || 'None'}
                  </div>
                  <div className="text-xs text-slate-700 mt-1">Reason: {q.reason || 'Consultation'}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {q.status === 'CONFIRMED' && (
                  <>
                    <Button onClick={() => updateStatus(q.id, 'COMPLETED')}>Complete</Button>
                    <Button variant="danger" onClick={() => updateStatus(q.id, 'NO_SHOW')}>No-show</Button>
                  </>
                )}
                {!q.prescription_id && q.status !== 'NO_SHOW' && (
                  <Button
                    variant="secondary"
                    onClick={() => { setRxAppt(q); setRxItems([]); setNotes(''); setMedSearch(''); setRxLabId(''); }}
                  >
                    Write Rx
                  </Button>
                )}
                {q.prescription_id && <span className="px-3 py-1.5 rounded-lg bg-teal-50 text-[#0F766E] text-xs font-semibold">Rx #{q.prescription_id}</span>}
                <Button
                  variant="secondary"
                  onClick={() => { setLabAppt(q); setSelectedLabId(labTests[0]?.id || ''); }}
                >
                  Order Lab
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {rxAppt && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Rx — {rxAppt.patient_name}</h3>
                <p className="text-xs text-slate-500">{rxAppt.age || '-'}y • {rxAppt.appointment_date} • Slot {rxAppt.slot_time}</p>
              </div>
              <button onClick={() => setRxAppt(null)} className="text-slate-400">✕</button>
            </div>
            <div>
              <input
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Search medicine from master catalog..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <div className="flex flex-wrap gap-1.5 mt-2 max-h-28 overflow-y-auto">
                {filteredMeds.slice(0, 12).map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => addMedRow(m)}
                    className="px-2.5 py-1 rounded-full bg-[#F0FDFA] border border-teal-200 text-[#0F766E] text-xs font-semibold hover:bg-teal-100"
                  >
                    Add {m.name} +
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={submitRx} className="space-y-3">
              {rxItems.map((it, idx) => (
                <div key={it.medicine_id} className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-2.5 rounded-lg bg-slate-50 text-xs items-center">
                  <div className="col-span-2 sm:col-span-1 font-semibold text-slate-800">{it.name}</div>
                  <input value={it.dose} onChange={(e) => { const c = [...rxItems]; c[idx].dose = e.target.value; setRxItems(c); }} placeholder="Dose" className="px-2 py-1 border rounded bg-white" required />
                  <input value={it.frequency} onChange={(e) => { const c = [...rxItems]; c[idx].frequency = e.target.value; setRxItems(c); }} placeholder="Freq" className="px-2 py-1 border rounded bg-white" required />
                  <input value={it.duration} onChange={(e) => { const c = [...rxItems]; c[idx].duration = e.target.value; setRxItems(c); }} placeholder="Duration" className="px-2 py-1 border rounded bg-white" required />
                  <div className="flex gap-1">
                    <input type="number" min={1} value={it.quantity} onChange={(e) => { const c = [...rxItems]; c[idx].quantity = Number(e.target.value); setRxItems(c); }} className="w-14 px-2 py-1 border rounded bg-white" required />
                    <button type="button" onClick={() => setRxItems(rxItems.filter((_, i) => i !== idx))} className="text-red-600 px-1">✕</button>
                  </div>
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Advice</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Drink warm water. Review after 3 days..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Order Lab Test (Optional)</label>
                <select value={rxLabId} onChange={(e) => setRxLabId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white">
                  <option value="">None</option>
                  {labTests.map((t) => <option key={t.id} value={t.id}>{t.name} (₹{t.price})</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setRxAppt(null)}>Cancel</Button>
                <Button type="submit">Save Prescription</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {labAppt && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Order Lab Test for {labAppt.patient_name}</h3>
            <form onSubmit={submitLab} className="space-y-4">
              <select value={selectedLabId} onChange={(e) => setSelectedLabId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white">
                {labTests.map((t) => <option key={t.id} value={t.id}>{t.name} (₹{t.price})</option>)}
              </select>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setLabAppt(null)}>Cancel</Button>
                <Button type="submit">Order Test</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
