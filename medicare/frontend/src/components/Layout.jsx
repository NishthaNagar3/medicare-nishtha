import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const NAV = {
  PATIENT: [
    { to: '/patient/dashboard', label: 'Dashboard' },
    { to: '/patient/appointments', label: 'My Appointments' },
    { to: '/patient/doctors', label: 'Find Doctors' },
    { to: '/patient/prescriptions', label: 'Prescriptions' },
    { to: '/patient/labs', label: 'Lab Tests' },
    { to: '/patient/pharmacy', label: 'Pharmacy' },
    { to: '/patient/profile', label: 'Profile' }
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Overview' },
    { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/patients', label: 'Patients' },
    { to: '/admin/appointments', label: 'Appointments' },
    { to: '/admin/prescriptions', label: 'Prescriptions' },
    { to: '/admin/medicines', label: 'Medicines' },
    { to: '/admin/labs', label: 'Lab Tests' },
    { to: '/admin/profile', label: 'Settings' }
  ],
  DOCTOR: [
    { to: '/doctor/dashboard', label: 'Dashboard' },
    { to: '/doctor/queue', label: "Today's Queue" },
    { to: '/doctor/appointments', label: 'My Appointments' },
    { to: '/doctor/prescriptions', label: 'Prescriptions' },
    { to: '/doctor/labs', label: 'Lab Orders' },
    { to: '/doctor/profile', label: 'Profile' }
  ],
  PHARMACIST: [
    { to: '/pharmacist/dashboard', label: 'Dashboard' },
    { to: '/pharmacist/medicines', label: 'Medicines' },
    { to: '/pharmacist/orders', label: 'Orders' },
    { to: '/pharmacist/labs', label: 'Lab Bookings' },
    { to: '/pharmacist/profile', label: 'Profile' }
  ]
};

export function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV[user?.role] || [];
  const brand = user?.role === 'ADMIN' ? '+ MediCare Admin' : '+ MediCare';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-60 bg-[#0F2A3D] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="text-lg font-bold tracking-tight text-white">{brand}</div>
          <button className="md:hidden text-slate-300 text-lg" onClick={onClose}>✕</button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="text-xs font-semibold text-white truncate">{user?.name}</div>
          <div className="text-[11px] text-slate-400 truncate mb-3">{user?.email}</div>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition"
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

export default function Layout() {
  const { user, cart } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notif, setNotif] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifSummary, setNotifSummary] = useState([]);

  useEffect(() => {
    const ep =
      user?.role === 'PATIENT' ? '/dashboard/patient' :
      user?.role === 'DOCTOR' ? '/dashboard/doctor' :
      user?.role === 'PHARMACIST' ? '/dashboard/pharmacist' :
      user?.role === 'ADMIN' ? '/admin/stats' : null;
    if (!ep) return;
    api.get(ep).then((r) => {
      const d = r.data;
      if (user.role === 'PATIENT') {
        setNotif(d.notificationCount || 0);
        const list = [];
        if (d.upcomingCount) list.push(`${d.upcomingCount} upcoming appointment(s)`);
        if (d.labsReady) list.push(`${d.labsReady} lab report(s) ready`);
        setNotifSummary(list);
      } else if (user.role === 'DOCTOR') {
        setNotif(d.notificationCount || 0);
        setNotifSummary(d.pendingToday ? [`${d.pendingToday} patient(s) waiting today`] : []);
      } else if (user.role === 'PHARMACIST') {
        setNotif(d.notificationCount || 0);
        const list = [];
        if (d.pendingOrdersCount) list.push(`${d.pendingOrdersCount} pending order(s)`);
        if (d.lowStockCount) list.push(`${d.lowStockCount} low-stock medicine(s)`);
        setNotifSummary(list);
      } else if (user.role === 'ADMIN') {
        const low = (d.lowStockMedicines || []).length;
        setNotif(low + (d.todaysAppointments || 0));
        setNotifSummary([
          `${d.todaysAppointments || 0} appointment(s) today`,
          `${low} low-stock medicine alert(s)`
        ]);
      }
    }).catch(() => {});
  }, [user?.role]);

  return (
    <div className="min-h-screen flex bg-[#F1F5F9]">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 lg:px-6 h-14 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button className="md:hidden px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700" onClick={() => setOpen(true)}>
              ☰
            </button>
            <span className="text-xs font-medium text-slate-500 hidden sm:inline">
              Signed in as <strong className="text-slate-800">{user?.name}</strong> ({user?.role})
            </span>
          </div>

          <div className="flex items-center gap-3 relative">
            {user?.role === 'PATIENT' && (
              <button
                onClick={() => navigate('/patient/pharmacy')}
                className="px-3 py-1.5 rounded-lg bg-[#0F2A3D] text-white text-xs font-semibold"
              >
                Cart ({cart.reduce((s, i) => s + i.qty, 0)})
              </button>
            )}
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-[#F0FDFA] border border-teal-200 text-[#0F766E] text-xs font-semibold flex items-center gap-1.5"
            >
              <span>🔔</span>
              <span>{notif} notifications</span>
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-11 w-64 bg-white rounded-xl shadow-lg border border-slate-200 p-3 z-30 text-xs space-y-1.5">
                <div className="font-bold text-slate-800">Notifications</div>
                {notifSummary.length ? (
                  notifSummary.map((line, i) => <div key={i} className="text-slate-600 py-1 border-t border-slate-100">{line}</div>)
                ) : (
                  <div className="text-slate-400">You are all caught up.</div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="p-4 lg:p-6 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
