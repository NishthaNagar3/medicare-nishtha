import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const NAV = {
  PATIENT: [
    { to: '/patient/dashboard', label: 'Dashboard' },
    { to: '/patient/doctors', label: 'Find Doctors' },
    { to: '/patient/appointments', label: 'My Appointments' },
    { to: '/patient/prescriptions', label: 'My Prescriptions' },
    { to: '/patient/pharmacy', label: 'Pharmacy' },
    { to: '/patient/labs', label: 'Lab Tests' },
    { to: '/patient/profile', label: 'Profile' }
  ],
  DOCTOR: [
    { to: '/doctor/dashboard', label: 'Dashboard' },
    { to: '/doctor/queue', label: "Today's Queue" },
    { to: '/doctor/profile', label: 'Profile' }
  ],
  PHARMACIST: [
    { to: '/pharmacist/dashboard', label: 'Dashboard' },
    { to: '/pharmacist/medicines', label: 'Medicines' },
    { to: '/pharmacist/orders', label: 'Orders' },
    { to: '/pharmacist/labs', label: 'Lab Bookings' }
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Overview' },
    { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/patients', label: 'Patients' },
    { to: '/admin/records', label: 'Appointments & Orders' }
  ]
};

export default function Layout() {
  const { user, logout, cart } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notif, setNotif] = useState(0);

  useEffect(() => {
    const ep =
      user?.role === 'PATIENT' ? '/dashboard/patient' :
      user?.role === 'DOCTOR' ? '/dashboard/doctor' :
      user?.role === 'PHARMACIST' ? '/dashboard/pharmacist' : null;
    if (ep) {
      api.get(ep).then((r) => setNotif(r.data.notificationCount || 0)).catch(() => {});
    }
  }, [user?.role]);

  const items = NAV[user?.role] || [];
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F1F5F9]">
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0F2A3D] text-white flex flex-col transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xl font-bold tracking-tight text-[#14B8A6]">MediCare</div>
            <div className="text-xs text-slate-300 mt-0.5">{user?.role} Portal</div>
          </div>
          <button className="lg:hidden text-slate-300" onClick={() => setOpen(false)}>✕</button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-[#0F766E] text-white' : 'text-slate-200 hover:bg-white/10'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="text-sm font-medium truncate">{user?.name}</div>
          <div className="text-xs text-slate-400 truncate mb-3">{user?.email}</div>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 lg:px-6 h-14 flex items-center justify-between sticky top-0 z-20">
          <button className="lg:hidden px-2.5 py-1.5 rounded-lg border text-sm" onClick={() => setOpen(true)}>
            Menu
          </button>
          <div className="hidden lg:block text-sm text-slate-500">
            Welcome back, <span className="font-semibold text-[#0F2A3D]">{user?.name}</span>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === 'PATIENT' && (
              <button
                onClick={() => navigate('/patient/pharmacy')}
                className="px-3 py-1.5 rounded-lg bg-[#F0FDFA] text-[#0F766E] text-xs font-semibold"
              >
                Cart ({cart.reduce((s, i) => s + i.qty, 0)})
              </button>
            )}
            <div className="relative px-2.5 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-[#0F2A3D]" title="Notifications">
              🔔 {notif > 0 && <span className="ml-1 px-1.5 py-0.5 bg-[#0F766E] text-white rounded-full text-[10px]">{notif}</span>}
            </div>
          </div>
        </header>
        <main className="p-4 lg:p-6 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
