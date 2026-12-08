import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Avatar, Card, EmptyState, ErrorBanner, Skeleton } from '../../components/UI';

export default function FindDoctors() {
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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors(1, false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Find Doctors</h1>
        <p className="text-sm text-slate-500">Search by doctor name, specialization, or symptom</p>
      </div>

      <Card className="space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-2.5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, specialization or symptom..."
            className="flex-1 min-w-[220px] px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0F766E]"
          />
          <button className="px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white text-xs font-semibold">
            Search
          </button>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            Filters {filtersOpen ? '▲' : '▼'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {specs.map((s) => (
            <button
              key={s}
              onClick={() => setSpecialization(s)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                specialization === s ? 'bg-[#0F766E] text-white' : 'bg-[#F0FDFA] text-[#0F766E] hover:bg-teal-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {filtersOpen && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-100">
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
              <option value="">Any Availability</option>
              <option value="today">Available Today</option>
              <option value="tomorrow">Available Tomorrow</option>
            </select>
            <input type="number" min={0} placeholder="Min Fee (₹)" value={minFee} onChange={(e) => setMinFee(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 text-xs" />
            <input type="number" min={0} placeholder="Max Fee (₹)" value={maxFee} onChange={(e) => setMaxFee(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 text-xs" />
            <select value={minRating} onChange={(e) => setMinRating(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
              <option value="">Min Rating</option>
              <option value="4.5">4.5+ ★</option>
              <option value="4.8">4.8+ ★</option>
            </select>
            <input type="number" min={0} placeholder="Min Exp (yrs)" value={minExperience} onChange={(e) => setMinExperience(e.target.value)} onBlur={() => fetchDoctors(1, false)} className="px-3 py-2 rounded-lg border border-slate-200 text-xs" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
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
            <Card key={d.id} className="flex flex-col justify-between gap-4">
              <div className="flex gap-3.5">
                <Avatar name={d.name} variant={idx % 2 === 0 ? 'teal' : 'blue'} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-800 truncate">{d.name}</h3>
                  <div className="text-xs font-semibold text-[#0F766E]">{d.specialization}</div>
                  <div className="text-xs text-slate-500 mt-1">{d.experience_years} yrs exp • ★ {Number(d.rating).toFixed(1)}</div>
                </div>
              </div>
              <div className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5">
                Consultation: <strong className="text-slate-800">₹{d.consultation_fee}</strong> •{' '}
                <span className="text-[#0F766E] font-medium">
                  {d.next_slot ? `Next slot: ${d.next_slot.date} ${d.next_slot.time}` : 'No slots in 7d'}
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/patient/book/${d.id}`}
                  className="flex-1 text-center py-2 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white text-xs font-semibold"
                >
                  Book Now
                </Link>
                <Link
                  to={`/patient/doctors/${d.id}`}
                  className="flex-1 text-center py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  View Profile
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {page < totalPages && (
        <div className="text-center">
          <button
            onClick={() => fetchDoctors(page + 1, true)}
            className="px-6 py-2.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
