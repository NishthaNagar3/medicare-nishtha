import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-sm p-10 text-center max-w-md">
        <div className="text-4xl font-bold text-[#0F766E]">404</div>
        <h1 className="text-xl font-bold text-[#0F2A3D] mt-2">Page not found</h1>
        <p className="text-sm text-slate-500 mt-2">The page you requested does not exist.</p>
        <Link to="/" className="inline-block mt-5 px-5 py-2.5 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">
          Go Home
        </Link>
      </div>
    </div>
  );
}
