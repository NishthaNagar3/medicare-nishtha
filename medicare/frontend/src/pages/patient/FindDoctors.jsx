import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { Avatar, Button, Card, EmptyState, ErrorBanner, Modal, Skeleton, useToast } from '../../components/UI';

export default function FindDoctors() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [specs, setSpecs] = useState(['All']);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [minFee, setMinFee] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [minRating, setMinRating] = useState('');
  const [minExperience, setMinExperience] = useState('');
  const [availability, setAvailability] = useState('');
  const [sort, setSort] = useState('rating');

  const [profileDoc, setProfileDoc] = useState(null);
  const [bookDoc, setBookDoc] = useState(null);
  const [bookDate, setBookDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bookSlots, setBookSlots] = useState([]);
  const [bookSlot, setBookSlot] = useState('');
  const [bookReason, setBookReason] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api.get('/doctors/specializations').then((r) => setSpecs(['All', ...(r.data || [])])).catch(() => {});
  }, []);

  const fetchDoctors = async (p = 1, append = false) => {
    setLoading(true);
    setErr('');
    try {
      const { data } = await api.get('/doctors', {
        params: { search, specialization, minFee, maxFee, minRating, minExperience, availability, sort, page: p }
      });
      setDoctors((prev) => (append ? [...prev, ...data.data] : data.data));
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(1, false); }, [specialization, sort, availability]);

  useEffect(() => {
    if (!bookDoc || !bookDate) return;
    setBookSlot('');
    api.get(`/doctors/${bookDoc.id}/slots`, { params: { date: bookDate } })
      .then((r) => setBookSlots(r.data.slots || []))
      .catch(() => setBookSlots([]));
  }, [bookDoc, bookDate]);

  const openProfile = async (id) => {
    try {
      const { data } = await api.get(`/doctors/${id}`);
      setProfileDoc(data);
    } catch {
      toast('Failed to load doctor profile', 'error');
    }
  };

  const confirmModalBooking = async () => {
    if (!bookSlot) return;
    setBooking(true);
    try {
      const { data } = await api.post('/appointments', {
        doctor_id: bookDoc.id,
        appointment_date: bookDate,
        slot_time: bookSlot,
        reason: bookReason
      });
      toast(`Appointment #${data.id} confirmed!`);
      setBookDoc(null);
      navigate('/patient/appointments');
    } catch (e) {
      toast(e.response?.data?.message || 'Slot unavailable', 'error');
      api.get(`/doctors/${bookDoc.id}/slots`, { params: { date: bookDate } }).then((r) => setBookSlots(r.data.slots || []));
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Find Doctors</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Search by doctor name, specialization, or symptom</p>
      </div>

      <Card className="space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); fetchDoctors(1, false); }} className="flex flex-wrap gap-2.5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, specialization or symptom..."
            className="flex-1 min-w-[220px] px-4 py-2.5 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm focus:outline-none focus:border-[#0F766E]"
          />
          <Button type="submit" className="px-5 py-2.5">Search</Button>
          <Button type="button" variant="secondary" onClick={() => setFiltersOpen((v) => !v)}>
            Filters {filtersOpen ? '▲' : '▼'}
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {specs.map((s) => (
            <button
              key={s}
              onClick={() => setSpecialization(s)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                specialization === s
                  ? 'bg-[#0F766E] dark:bg-[#14B8A6] text-white dark:text-slate-950'
                  : 'bg-[#F0FDFA] dark:bg-teal-500/15 text-[#0F766E] dark:text-[#14B8A6] hover:bg-teal-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {filtersOpen && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 text-xs bg-white dark:bg-[#08161E]">
              <option value="">Any Availability</option>
              <option value="today">Available Today</option>
              <option value="tomorrow">Available Tomorrow</option>
            </select>
            <input type="number" min={0} placeholder="Min Fee (₹)" value={minFee} onChange={(e) => setMinFee(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white dark:bg-[#08161E] text-xs" />
            <input type="number" min={0} placeholder="Max Fee (₹)" value={maxFee} onChange={(e) => setMaxFee(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white dark:bg-[#08161E] text-xs" />
            <select value={minRating} onChange={(e) => setMinRating(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 text-xs bg-white dark:bg-[#08161E]">
              <option value="">Min Rating</option>
              <option value="4.5">4.5+ ★</option>
              <option value="4.8">4.8+ ★</option>
            </select>
            <input type="number" min={0} placeholder="Min Exp (yrs)" value={minExperience} onChange={(e) => setMinExperience(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white dark:bg-[#08161E] text-xs" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 text-xs bg-white dark:bg-[#08161E]">
              <option value="rating">Sort: Rating</option>
              <option value="fees">Sort: Fees (Low→High)</option>
              <option value="experience">Sort: Experience</option>
            </select>
          </div>
        )}
      </Card>

      {err && <ErrorBanner message={err} onRetry={() => fetchDoctors(1, false)} />}

      {loading && !doctors.length ? (
        <Skeleton rows={4} />
      ) : !doctors.length ? (
        <EmptyState icon="🩺" title="No doctors found" sub="Try adjusting your search or clearing filters." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((d, idx) => (
            <Card key={d.id} lift className="flex flex-col justify-between gap-4">
              <div className="flex gap-3.5">
                <Avatar name={d.name} variant={idx % 2 === 0 ? 'teal' : 'blue'} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white truncate">{d.name}</h3>
                  <div className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6]">{d.specialization}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{d.experience_years} yrs exp • ★ {Number(d.rating).toFixed(1)}</div>
                </div>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 bg-[#F0FDFA]/70 dark:bg-teal-950/30 rounded-lg p-2.5">
                Consultation: <strong className="text-slate-900 dark:text-white">₹{d.consultation_fee}</strong> •{' '}
                <span className="text-[#0F766E] dark:text-[#14B8A6] font-medium">
                  {d.next_slot ? `Next slot: ${d.next_slot.date} ${d.next_slot.time}` : 'No slots in 7d'}
                </span>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => { setBookDoc(d); setBookDate(d.next_slot?.date || new Date().toISOString().slice(0, 10)); setBookReason(''); }}>
                  Book Now
                </Button>
                <Button variant="secondary" className="flex-1" onClick={() => openProfile(d.id)}>
                  View Profile
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {page < totalPages && (
        <div className="text-center">
          <Button variant="secondary" onClick={() => fetchDoctors(page + 1, true)} className="px-6 py-2.5">
            Load more
          </Button>
        </div>
      )}

      <Modal open={!!profileDoc} onClose={() => setProfileDoc(null)} title={profileDoc?.name} maxWidth="max-w-xl">
        {profileDoc && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Avatar name={profileDoc.name} size="lg" />
              <div className="text-sm space-y-1">
                <div className="font-semibold text-[#0F766E]">{profileDoc.specialization} • ★ {Number(profileDoc.rating).toFixed(1)}</div>
                <div className="text-xs text-slate-500">{profileDoc.qualifications} • {profileDoc.experience_years} yrs exp</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Fee: ₹{profileDoc.consultation_fee} • Weekly Off: {profileDoc.weekly_off}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Timings: {profileDoc.timings?.start} – {profileDoc.timings?.end}</div>
              </div>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{profileDoc.bio}</p>
            <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
              <div className="text-xs font-bold mb-2">Recent Reviews ({profileDoc.reviews?.length || 0})</div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(profileDoc.reviews || []).map((r) => (
                  <div key={r.id} className="p-2.5 rounded-lg bg-slate-50/90 dark:bg-[#0D232E]/80 border border-slate-200/70 dark:border-teal-400/20 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span>{r.patient_name}</span>
                      <span className="text-amber-500">{'★'.repeat(r.rating)}</span>
                    </div>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-300">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <Link to={`/patient/doctors/${profileDoc.id}`} className="text-xs font-semibold text-[#0F766E] hover:underline">
                Open Full Profile &amp; Review Page -&gt;
              </Link>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setProfileDoc(null)}>Close</Button>
                <Button onClick={() => { const d = profileDoc; setProfileDoc(null); setBookDoc(d); }}>Book Consultation</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!bookDoc} onClose={() => setBookDoc(null)} title={bookDoc ? `Book Consultation — ${bookDoc.name}` : ''} maxWidth="max-w-lg">
        {bookDoc && (
          <div className="space-y-4">
            <div className="text-xs text-[#0F766E] font-semibold">
              {bookDoc.specialization} • Fee ₹{bookDoc.consultation_fee} • Off: {bookDoc.weekly_off}
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Consultation Date</label>
              <input type="date" value={bookDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setBookDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Available Slots</label>
              <div className="grid grid-cols-3 gap-2 max-h-44 overflow-y-auto">
                {bookSlots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setBookSlot(s.time)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold border transition ${
                      !s.available
                        ? 'bg-slate-100 dark:bg-[#08161E]/75 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-teal-400/15 cursor-not-allowed'
                        : bookSlot === s.time
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'border-[#0F766E] text-[#0F766E] hover:bg-[#F0FDFA]'
                    }`}
                  >
                    {s.time} {s.booked ? '• Booked' : ''}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Reason for Visit</label>
              <input value={bookReason} onChange={(e) => setBookReason(e.target.value)} placeholder="Symptoms or reason..." className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm" />
            </div>
            <div className="flex justify-between items-center pt-2">
              <Link to={`/patient/book/${bookDoc.id}`} className="text-xs font-semibold text-[#0F766E] hover:underline">
                Full Month Calendar View -&gt;
              </Link>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setBookDoc(null)}>Cancel</Button>
                <Button disabled={!bookSlot || booking} onClick={confirmModalBooking}>{booking ? 'Booking...' : 'Confirm Booking'}</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
