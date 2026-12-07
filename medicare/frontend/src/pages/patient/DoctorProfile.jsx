import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

export default function DoctorProfile() {
  const { id } = useParams();
  const { toast } = useToast();
  const [doc, setDoc] = useState(null);
  const [err, setErr] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const load = () => {
    setErr('');
    api.get(`/doctors/${id}`).then((r) => setDoc(r.data)).catch((e) => setErr(e.response?.data?.message || 'Failed to load profile'));
  };

  useEffect(() => { load(); }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/doctors/${id}/reviews`, { rating, comment });
      toast('Review submitted');
      setComment('');
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to submit review', 'error');
    }
  };

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (!doc) return <Skeleton rows={3} />;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F0FDFA] text-[#0F766E]">{doc.specialization}</span>
            <h1 className="text-2xl font-bold text-[#0F2A3D] mt-2">{doc.name}</h1>
            <p className="text-sm text-slate-600">{doc.qualifications} • {doc.experience_years} years experience</p>
            <p className="text-sm text-slate-700 mt-3 max-w-2xl">{doc.bio}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-xs text-slate-600">
              <span><strong>Fee:</strong> ₹{doc.consultation_fee}</span>
              <span><strong>Rating:</strong> ★ {Number(doc.rating).toFixed(1)}</span>
              <span><strong>Timings:</strong> {doc.timings?.start} – {doc.timings?.end} ({doc.timings?.slot_minutes}m slots)</span>
              <span><strong>Weekly Off:</strong> {doc.weekly_off}</span>
            </div>
          </div>
          <Link to={`/patient/book/${doc.id}`} className="px-5 py-2.5 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">
            Book Appointment
          </Link>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-[#0F2A3D] mb-4">Patient Reviews ({doc.reviews?.length || 0})</h2>
          {doc.reviews?.length ? (
            <div className="space-y-3">
              {doc.reviews.map((r) => (
                <div key={r.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#0F2A3D]">{r.patient_name}</span>
                    <span className="text-amber-600">{'★'.repeat(r.rating)}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{r.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No reviews yet.</p>
          )}
        </Card>

        <Card>
          <h2 className="text-base font-bold text-[#0F2A3D] mb-3">Leave a Review</h2>
          <form onSubmit={submitReview} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Rating</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border text-sm">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Comment</label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                placeholder="Share your consultation experience..."
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
            </div>
            <button className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">Submit Review</button>
          </form>
        </Card>
      </div>
    </div>
  );
}
