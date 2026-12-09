import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { Avatar, Button, Card, EmptyState, ErrorBanner, Skeleton, useToast } from '../../components/UI';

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
          <div className="flex gap-4">
            <Avatar name={doc.name} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F0FDFA] text-[#0F766E]">{doc.specialization}</span>
                <span className="text-xs font-semibold text-amber-600">★ {Number(doc.rating).toFixed(1)}</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-800 mt-1.5">{doc.name}</h1>
              <p className="text-sm text-slate-500">{doc.qualifications} • {doc.experience_years} years experience</p>
              <p className="text-sm text-slate-700 mt-3 max-w-2xl">{doc.bio}</p>
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-slate-600">
                <span><strong>Consultation Fee:</strong> ₹{doc.consultation_fee}</span>
                <span><strong>Timings:</strong> {doc.timings?.start} – {doc.timings?.end} ({doc.timings?.slot_minutes}m)</span>
                <span><strong>Weekly Off:</strong> {doc.weekly_off}</span>
                {doc.next_slot && <span className="text-[#0F766E] font-semibold">Next Slot: {doc.next_slot.date} {doc.next_slot.time}</span>}
              </div>
            </div>
          </div>
          <Link to={`/patient/book/${doc.id}`} className="px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white text-xs font-semibold">
            Book Appointment
          </Link>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-slate-800 mb-4">Patient Reviews ({doc.reviews?.length || 0})</h2>
          {doc.reviews?.length ? (
            <div className="space-y-3">
              {doc.reviews.map((r) => (
                <div key={r.id} className="p-3.5 rounded-lg bg-slate-50/90 dark:bg-[#0D232E]/80 border border-slate-200/70 dark:border-teal-400/20">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-800">{r.patient_name}</span>
                    <span className="text-amber-500">{'★'.repeat(r.rating)}</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{r.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="★" title="No reviews yet" />
          )}
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-800 mb-1">Leave a Review</h2>
          <p className="text-xs text-slate-500 mb-3">Available after completing a consultation with this doctor.</p>
          <form onSubmit={submitReview} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Rating</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white">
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
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <Button type="submit">Submit Review</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
