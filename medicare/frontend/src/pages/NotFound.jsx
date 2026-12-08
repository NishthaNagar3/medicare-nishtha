import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-10 text-center max-w-md">
        <div className="text-5xl font-bold text-[#0F766E]">404</div>
        <h1 className="text-xl font-bold text-slate-800 mt-2">Page not found</h1>
        <p className="text-sm text-slate-500 mt-2">The page you are looking for does not exist or was moved.</p>
        <Link to="/" className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white text-sm font-semibold">
          Back to MediCare
        </Link>
      </div>
    </div>
  );
}
