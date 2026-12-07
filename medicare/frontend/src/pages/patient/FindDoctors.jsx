import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, EmptyState, ErrorBanner, Skeleton } from '../../components/UI';

const SPECS = ['All', 'Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'General Physician', 'Neurology'];

export default function FindDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [maxFee, setMaxFee] = useState('');
  const [minRating, setMinRating] = useState('');
  const [minExperience, setMinExperience] = useState('');
  const [availability, setAvailability] = useState('');
  const [sort, setSort] = useState('rating');

  const fetchDoctors = async (p = 1, append = false) => {
    setLoading(true);
    setErr('');
    try {
      const { data } = await api.get('/doctors', {
        params: { search, specialization, maxFee, minRating, minExperience, availability, sort, page: p }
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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors(1, false);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#0F2A3D]">Find Doctors</h1>

      <Card>
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor, specialization, or symptom (e.g. fever, chest, rash)..."
            className="flex-1 min-w-[240px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <button className="px-5 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">Search</button>
        </form>

        <div className="flex flex-wrap gap-2 mt-4">
          {SPECS.map((s) => (
            <button
              key={s}
              onClick={() => setSpecialization(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                specialization === s ? 'bg-[#0F766E] text-white' : 'bg-[#F0FDFA] text-[#0F766E] hover:bg-teal-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4 pt-4 border-t border-slate-100">
          <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="px-3 py-2 rounded-lg border text-xs">
            <option value="">Any Availability</option>
            <option value="today">Available Today</option>
            <option value="tomorrow">Available Tomorrow</option>
          </select>
          <input
            type="number"
            placeholder="Max Fee (₹)"
            value={maxFee}
            onChange={(e) => setMaxFee(e.target.value)}
            onBlur={() => fetchDoctors(1, false)}
            className="px-3 py-2 rounded-lg border text-xs"
          />
          <select value={minRating} onChange={(e) => { setMinRating(e.target.value); }} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border text-xs">
            <option value="">Min Rating</option>
            <option value="4.5">4.5+ ★</option>
            <option value="4.8">4.8+ ★</option>
          </select>
          <input
            type="number"
            placeholder="Min Exp (yrs)"
            value={minExperience}
            onChange={(e) => setMinExperience(e.target.value)}
            onBlur={() => fetchDoctors(1, false)}
            className="px-3 py-2 rounded-lg border text-xs"
          />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 rounded-lg border text-xs">
            <option value="rating">Sort: Highest Rating</option>
            <option value="fees">Sort: Lowest Fee</option>
            <option value="experience">Sort: Most Experienced</option>
          </select>
        </div>
      </Card>

      {err && <ErrorBanner message={err} onRetry={() => fetchDoctors(1, false)} />}

      {loading && !doctors.length ? (
        <Skeleton rows={4} />
      ) : !doctors.length ? (
        <EmptyState title="No doctors match your filters" sub="Try clearing filters or searching by symptom." />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {doctors.map((d) => {
            const initials = d.name.replace(/^Dr\.\s*/i, '').split(' ').map((x) => x[0]).join('').slice(0, 2);
            return (
              <Card key={d.id} className="flex flex-col justify-between gap-4">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#0F766E] text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-[#0F2A3D] truncate">{d.name}</h3>
                      <span className="text-xs font-semibold text-amber-600 shrink-0">★ {Number(d.rating).toFixed(1)}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#0F766E]">{d.specialization}</div>
                    <div className="text-xs text-slate-500 mt-1">{d.qualifications} • {d.experience_years} yrs exp</div>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                      <span className="font-bold text-[#0F2A3D]">₹{d.consultation_fee}</span>
                      <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#0F766E] font-medium">
                        {d.next_slot ? `Next: ${d.next_slot.date} ${d.next_slot.time}` : 'No slots in 7d'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <Link
                    to={`/patient/doctors/${d.id}`}
                    className="flex-1 text-center py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#0F2A3D] hover:bg-slate-50"
                  >
                    View Profile
                  </Link>
                  <Link
                    to={`/patient/book/${d.id}`}
                    className="flex-1 text-center py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0d655e]"
                  >
                    Book Now
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {page < totalPages && (
        <div className="text-center">
          <button
            onClick={() => fetchDoctors(page + 1, true)}
            className="px-6 py-2.5 rounded-lg bg-white border border-slate-200 text-sm font-semibold text-[#0F2A3D] hover:bg-slate-50"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
