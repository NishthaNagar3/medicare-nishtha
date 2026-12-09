import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/client';
import { Button, useToast } from './UI';

const NAV = {
  PATIENT: [
    { to: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/patient/appointments', label: 'My Appointments', icon: '📅' },
    { to: '/patient/doctors', label: 'Find Doctors', icon: '🩺' },
    { to: '/patient/prescriptions', label: 'Prescriptions', icon: '📋' },
    { to: '/patient/labs', label: 'Lab Tests', icon: '🧪' },
    { to: '/patient/pharmacy', label: 'Pharmacy', icon: '💊' },
    { to: '/patient/profile', label: 'Profile', icon: '👤' }
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Overview', icon: '📊' },
    { to: '/admin/doctors', label: 'Doctors & Staff', icon: '🩺' },
    { to: '/admin/patients', label: 'Patients', icon: '👥' },
    { to: '/admin/appointments', label: 'Appointments', icon: '📅' },
    { to: '/admin/prescriptions', label: 'Prescriptions', icon: '📋' },
    { to: '/admin/medicines', label: 'Medicines', icon: '💊' },
    { to: '/admin/labs', label: 'Lab Tests', icon: '🧪' },
    { to: '/admin/profile', label: 'Settings', icon: '⚙️' }
  ],
  DOCTOR: [
    { to: '/doctor/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/doctor/queue', label: "Today's Queue", icon: '🏥' },
    { to: '/doctor/appointments', label: 'My Appointments', icon: '📅' },
    { to: '/doctor/prescriptions', label: 'Prescriptions', icon: '📋' },
    { to: '/doctor/labs', label: 'Lab Orders', icon: '🧪' },
    { to: '/doctor/profile', label: 'Profile', icon: '👤' }
  ],
  PHARMACIST: [
    { to: '/pharmacist/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/pharmacist/medicines', label: 'Medicines', icon: '💊' },
    { to: '/pharmacist/orders', label: 'Orders', icon: '📦' },
    { to: '/pharmacist/labs', label: 'Lab Bookings', icon: '🧪' },
    { to: '/pharmacist/profile', label: 'Profile', icon: '👤' }
  ]
};

export function Sidebar({ open, onClose, collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const items = NAV[user?.role] || [];
  const brand = user?.role === 'ADMIN' ? '+ MediCare Admin' : '+ MediCare';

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
        <div className={`h-16 border-b border-white/15 flex items-center shrink-0 ${collapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center font-bold text-lg text-[#5EEAD4] transition"
            >
              +
            </button>
          ) : (
            <>
              <div className="text-lg font-bold tracking-tight text-white truncate">{brand}</div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  title="Collapse sidebar"
                  className="hidden md:flex w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 items-center justify-center text-xs text-teal-100 transition"
                >
                  «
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
              <span className="text-base shrink-0">{item.icon}</span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className={`p-3 border-t border-white/15 ${collapsed ? 'flex justify-center' : ''}`}>
          {collapsed ? (
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-sm"
            >
              ⎋
            </button>
          ) : (
            <div className="space-y-2.5 px-1">
              <div>
                <div className="text-xs font-semibold text-white truncate">{user?.name}</div>
                <div className="text-[11px] text-teal-200/80 truncate">{user?.email}</div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-2 px-3 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition"
              >
                → Sign Out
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
    <div className="min-h-screen relative z-10 flex">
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
              className="px-3 py-1.5 rounded-lg bg-white/80 dark:bg-[#0D232E]/85 border border-slate-200 dark:border-teal-400/25 text-xs font-semibold text-slate-700 dark:text-slate-100 hover:border-[#0F766E] transition"
            >
              {dark ? '☀️ Light' : '🌙 Dark'}
            </button>

            {user?.role === 'PATIENT' && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-[#0F2A3D] hover:bg-[#163a54] border border-white/10 text-white text-xs font-semibold transition"
              >
                🛒 Cart ({cartCount})
              </button>
            )}

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-[#F0FDFA] dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 text-[#0F766E] dark:text-[#14B8A6] text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <span>🔔</span>
              <span>{unreadCount} notif ▾</span>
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
