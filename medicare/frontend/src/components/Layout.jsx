import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/client';
import { Button, useToast } from './UI';

const ICON_PATHS = {
  grid: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
  calendar: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
  users: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
  userGroup: 'M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z',
  document: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  beaker: 'M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5',
  store: 'M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z',
  archive: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z',
  clipboardCheck: 'M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3l1.5 1.5 3-3.75',
  userCircle: 'M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z',
  cog: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  logout: 'M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75',
  chevronsLeft: 'M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5',
  plus: 'M12 5v14M5 12h14',
  sun: 'M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z',
  moon: 'M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z',
  cart: 'M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z',
  bell: 'M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0'
};

function HeroIcon({ name, className = 'w-[18px] h-[18px]', strokeWidth = 2 }) {
  return (
    <svg
      className={`${className} shrink-0`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

const NAV = {
  PATIENT: [
    { to: '/patient/dashboard', label: 'Dashboard', icon: 'grid' },
    { to: '/patient/appointments', label: 'My Appointments', icon: 'calendar' },
    { to: '/patient/doctors', label: 'Find Doctors', icon: 'users' },
    { to: '/patient/prescriptions', label: 'Prescriptions', icon: 'document' },
    { to: '/patient/labs', label: 'Lab Tests', icon: 'beaker' },
    { to: '/patient/pharmacy', label: 'Pharmacy', icon: 'store' },
    { to: '/patient/profile', label: 'Profile', icon: 'userCircle' }
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Overview', icon: 'grid' },
    { to: '/admin/doctors', label: 'Doctors', icon: 'users' },
    { to: '/admin/patients', label: 'Patients', icon: 'userGroup' },
    { to: '/admin/appointments', label: 'Appointments', icon: 'calendar' },
    { to: '/admin/prescriptions', label: 'Prescriptions', icon: 'document' },
    { to: '/admin/medicines', label: 'Medicines', icon: 'beaker' },
    { to: '/admin/labs', label: 'Lab Tests', icon: 'clipboardCheck' },
    { to: '/admin/profile', label: 'Settings', icon: 'cog' }
  ],
  DOCTOR: [
    { to: '/doctor/dashboard', label: 'Dashboard', icon: 'grid' },
    { to: '/doctor/queue', label: "Today's Queue", icon: 'userGroup' },
    { to: '/doctor/appointments', label: 'My Appointments', icon: 'calendar' },
    { to: '/doctor/prescriptions', label: 'Prescriptions', icon: 'document' },
    { to: '/doctor/labs', label: 'Lab Orders', icon: 'beaker' },
    { to: '/doctor/profile', label: 'Profile', icon: 'userCircle' }
  ],
  PHARMACIST: [
    { to: '/pharmacist/dashboard', label: 'Dashboard', icon: 'grid' },
    { to: '/pharmacist/medicines', label: 'Medicines', icon: 'beaker' },
    { to: '/pharmacist/orders', label: 'Orders', icon: 'archive' },
    { to: '/pharmacist/labs', label: 'Lab Bookings', icon: 'clipboardCheck' },
    { to: '/pharmacist/profile', label: 'Profile', icon: 'userCircle' }
  ]
};

export function Sidebar({ open, onClose, collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const items = NAV[user?.role] || [];
  const brand = user?.role === 'ADMIN' ? 'MediCare Admin' : 'MediCare';
  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleLogout = () => {
    logout();
    toast('Signed out securely');
    navigate('/login');
  };

  return (
    <>
      {open && <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-30 md:hidden" onClick={onClose} />}
      <aside
        style={{ background: 'linear-gradient(180deg, #063431 0%, #094B45 50%, #0F766E 100%)' }}
        className={`fixed md:sticky top-0 left-0 z-40 h-screen text-white flex flex-col shrink-0 overflow-hidden transition-all duration-200 border-r border-white/10 ${
          collapsed ? 'md:w-[80px]' : 'md:w-[264px]'
        } w-[264px] ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className={`h-16 border-b border-white/15 flex items-center shrink-0 ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center text-[#5EEAD4] transition"
            >
              <HeroIcon name="plus" className="w-5 h-5" strokeWidth={2.6} />
            </button>
          ) : (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center text-[#5EEAD4] shrink-0">
                  <HeroIcon name="plus" className="w-4 h-4" strokeWidth={2.6} />
                </span>
                <span className="text-lg font-bold tracking-tight text-white truncate">{brand}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  title="Collapse sidebar"
                  className="hidden md:flex w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 items-center justify-center text-teal-100 transition"
                >
                  <HeroIcon name="chevronsLeft" className="w-4 h-4" />
                </button>
                <button className="md:hidden text-teal-100 text-lg px-1" onClick={onClose}>✕</button>
              </div>
            </>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto overflow-x-hidden">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl text-sm transition-all ${
                  collapsed ? 'justify-center px-2 py-2.5' : 'px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'opacity-100 bg-gradient-to-r from-[#14B8A6] to-[#0F766E] text-white font-bold shadow-md border border-white/20'
                    : 'opacity-[0.56] hover:opacity-[0.88] text-white hover:bg-white/10 font-medium'
                }`
              }
            >
              <HeroIcon name={item.icon} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className={`p-3 border-t border-white/15 ${collapsed ? 'flex justify-center' : ''}`}>
          {collapsed ? (
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-teal-100 transition"
            >
              <HeroIcon name="logout" />
            </button>
          ) : (
            <div className="space-y-2.5 px-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#14B8A6] text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{user?.name}</div>
                  <div className="text-[11px] text-teal-200/80 truncate">{user?.email}</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-2 px-3 rounded-lg bg-white/15 hover:bg-white/25 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2 transition"
              >
                <HeroIcon name="logout" className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default function Layout() {
  const { user, cart, updateCartQty, clearCart } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [readIds, setReadIds] = useState(() => new Set());
  const [cartOpen, setCartOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    const ep =
      user?.role === 'PATIENT' ? '/dashboard/patient' :
      user?.role === 'DOCTOR' ? '/dashboard/doctor' :
      user?.role === 'PHARMACIST' ? '/dashboard/pharmacist' :
      user?.role === 'ADMIN' ? '/admin/stats' : null;
    if (!ep) return;
    api.get(ep).then((r) => {
      const d = r.data;
      const list = [];
      if (user.role === 'PATIENT') {
        if (d.nextAppointment) {
          list.push({
            id: `next-${d.nextAppointment.id}`,
            text: `Next visit: ${d.nextAppointment.doctor_name} on ${d.nextAppointment.appointment_date} at ${d.nextAppointment.slot_time}`,
            to: '/patient/appointments'
          });
        }
        if (d.labsReady) list.push({ id: 'labs-ready', text: `${d.labsReady} lab report(s) ready to download`, to: '/patient/labs' });
        if (d.activePrescriptions) list.push({ id: 'rx-active', text: `${d.activePrescriptions} prescription(s) available`, to: '/patient/prescriptions' });
      } else if (user.role === 'DOCTOR') {
        if (d.pendingToday) list.push({ id: 'doc-q', text: `${d.pendingToday} patient(s) waiting in today's queue`, to: '/doctor/queue' });
        if (d.upcomingTotal) list.push({ id: 'doc-up', text: `${d.upcomingTotal} upcoming confirmed consultation(s)`, to: '/doctor/appointments' });
      } else if (user.role === 'PHARMACIST') {
        if (d.pendingOrdersCount) list.push({ id: 'ph-ord', text: `${d.pendingOrdersCount} pending pharmacy order(s)`, to: '/pharmacist/orders' });
        if (d.lowStockCount) list.push({ id: 'ph-low', text: `${d.lowStockCount} low-stock medicine alert(s)`, to: '/pharmacist/medicines' });
        if (d.outOrExpiredCount) list.push({ id: 'ph-out', text: `${d.outOrExpiredCount} out-of-stock / expired medicine(s)`, to: '/pharmacist/medicines' });
      } else if (user.role === 'ADMIN') {
        if (d.todaysAppointments) list.push({ id: 'ad-today', text: `${d.todaysAppointments} appointment(s) scheduled today`, to: '/admin/appointments' });
        if ((d.lowStockMedicines || []).length) list.push({ id: 'ad-low', text: `${d.lowStockMedicines.length} medicine(s) running low on stock`, to: '/admin/medicines' });
      }
      setAlerts(list);
    }).catch(() => {});
  }, [user?.role]);

  const unreadCount = alerts.filter((a) => !readIds.has(a.id)).length;
  const markAllRead = () => {
    setReadIds(new Set(alerts.map((a) => a.id)));
    toast('All notifications marked as read');
  };

  const handleToggleTheme = () => {
    const nextIsDark = !dark;
    toggleTheme();
    toast(nextIsDark ? 'Dark clinical theme enabled' : 'Light clinical theme enabled');
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + Number(i.price) * i.qty, 0);

  const checkoutDrawer = async () => {
    if (!cart.length) return;
    setCheckingOut(true);
    try {
      await api.post('/orders', { items: cart.map((c) => ({ medicine_id: c.id, qty: c.qty })) });
      toast('Order placed! Inventory decremented atomically.');
      clearCart();
      setCartOpen(false);
      navigate('/patient/pharmacy');
    } catch (e) {
      toast(e.response?.data?.message || 'Checkout failed', 'error');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen relative z-10 flex text-slate-900 dark:text-slate-100">
      <Sidebar open={open} onClose={() => setOpen(false)} collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="glass-card border-b border-teal-900/10 dark:border-teal-400/15 px-4 lg:px-6 h-16 flex items-center justify-between sticky top-0 z-20 rounded-none">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="md:hidden px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-teal-400/20 text-sm font-semibold"
              onClick={() => setOpen(true)}
            >
              ☰
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Signed in as <strong className="text-slate-900 dark:text-white">{user?.name}</strong>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#F0FDFA] dark:bg-teal-500/20 border border-teal-200 dark:border-teal-500/30 text-[#0F766E] dark:text-[#14B8A6] text-[10px] font-bold">
                {user?.role}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            <button
              type="button"
              onClick={handleToggleTheme}
              title={dark ? 'Switch to Light theme' : 'Switch to Dark theme'}
              className="w-8 h-8 rounded-lg bg-white/80 dark:bg-[#0D232E]/85 border border-slate-200 dark:border-teal-400/25 flex items-center justify-center text-slate-700 dark:text-amber-300 hover:border-[#0F766E] transition"
            >
              <HeroIcon name={dark ? 'sun' : 'moon'} className="w-4 h-4" />
            </button>

            {user?.role === 'PATIENT' && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-[#0F2A3D] hover:bg-[#163a54] border border-white/10 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <HeroIcon name="cart" className="w-3.5 h-3.5" />
                <span>Cart ({cartCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-[#F0FDFA] dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 text-[#0F766E] dark:text-[#14B8A6] text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <HeroIcon name="bell" className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>{unreadCount} notifications ▾</span>
            </button>

            {notifOpen && (
              <div className="glass-modal absolute right-0 top-12 w-80 rounded-2xl p-4 z-40 text-xs space-y-2 transition-all duration-200">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-teal-400/20 pb-2">
                  <span className="font-bold text-sm">Notifications ({unreadCount})</span>
                  {alerts.length > 0 && (
                    <button onClick={markAllRead} className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>
                {alerts.length ? (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto">
                    {alerts.map((a) => {
                      const isRead = readIds.has(a.id);
                      return (
                        <button
                          key={a.id}
                          onClick={() => {
                            setReadIds((s) => new Set([...s, a.id]));
                            setNotifOpen(false);
                            navigate(a.to);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border transition ${
                            isRead
                              ? 'border-slate-100 dark:border-teal-400/10 opacity-65'
                              : 'border-teal-200/70 dark:border-teal-500/30 bg-[#F0FDFA]/80 dark:bg-teal-950/40 font-medium'
                          }`}
                        >
                          • {a.text}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-4 text-center text-slate-400">No new alerts right now.</div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="p-4 lg:p-6 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {user?.role === 'PATIENT' && cartOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm z-50 flex justify-end" onClick={() => setCartOpen(false)}>
          <div
            className="glass-modal w-full max-w-sm h-full p-6 flex flex-col justify-between rounded-l-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-teal-400/20 pb-3">
                <h3 className="text-lg font-bold">Pharmacy Cart ({cartCount})</h3>
                <button onClick={() => setCartOpen(false)} className="text-slate-400 text-lg">✕</button>
              </div>
              {!cart.length ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Your cart is empty. Add medicines from Pharmacy or Prescriptions.
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl border border-slate-200 dark:border-teal-400/20 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold">{c.name}</div>
                        <div className="text-slate-500">₹{c.price} each</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => updateCartQty(c.id, c.qty - 1)} className="w-6 h-6 rounded border border-slate-300 dark:border-teal-400/30">-</button>
                        <span className="w-5 text-center font-semibold">{c.qty}</span>
                        <button onClick={() => updateCartQty(c.id, c.qty + 1)} className="w-6 h-6 rounded border border-slate-300 dark:border-teal-400/30">+</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 dark:border-teal-400/20 pt-4 space-y-3">
              <div className="flex justify-between font-bold text-sm">
                <span>Total</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => { setCartOpen(false); navigate('/patient/pharmacy'); }}>
                  Open Pharmacy
                </Button>
                <Button variant="navy" className="flex-1" disabled={!cart.length || checkingOut} onClick={checkoutDrawer}>
                  {checkingOut ? 'Placing...' : 'Checkout ->'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
