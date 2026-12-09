import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function Pharmacy() {
  const { cart, addToCart, updateCartQty, clearCart } = useAuth();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const rxId = params.get('rx');

  const [meds, setMeds] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadMeds = (p = 1) => {
    setLoading(true);
    setErr('');
    api.get('/medicines', { params: { search, page: p } })
      .then((r) => { setMeds(r.data.data || []); setPage(r.data.page); setTotalPages(r.data.totalPages); })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load medicines'))
      .finally(() => setLoading(false));
  };

  const loadOrders = () => {
    api.get('/orders').then((r) => setOrders(r.data.data || [])).catch(() => {});
  };

  useEffect(() => { loadMeds(1); loadOrders(); }, []);

  const checkout = async () => {
    if (!cart.length) return;
    try {
      await api.post('/orders', {
        prescription_id: rxId ? Number(rxId) : null,
        items: cart.map((c) => ({ medicine_id: c.id, qty: c.qty }))
      });
      toast('Order placed! Inventory decremented atomically.');
      clearCart();
      loadMeds(page);
      loadOrders();
    } catch (e) {
      toast(e.response?.data?.message || 'Checkout failed', 'error');
    }
  };

  const total = cart.reduce((s, c) => s + Number(c.price) * c.qty, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">MediCare Pharmacy</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Stock is validated and decremented atomically on checkout</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <form onSubmit={(e) => { e.preventDefault(); loadMeds(1); }} className="flex gap-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicines or category..."
                className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm"
              />
              <Button type="submit">Search</Button>
            </form>
          </Card>

          {err && <ErrorBanner message={err} onRetry={() => loadMeds(1)} />}
          {loading ? <Skeleton rows={4} /> : !meds.length ? (
            <EmptyState icon="💊" title="No medicines found" />
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {meds.map((m) => {
                const disabled = m.out_of_stock || m.expired;
                return (
                  <Card key={m.id} lift className="flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm">{m.name}</h3>
                        <span className="font-bold text-[#0F766E] dark:text-[#14B8A6] text-sm">₹{m.price}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.category} • Exp: {m.expiry_date}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{m.description}</p>
                      <div className="flex gap-1.5 mt-2">
                        {m.expired && <StatusPill status="EXPIRED" />}
                        {m.out_of_stock && <StatusPill status="OUT_OF_STOCK" />}
                        {m.low_stock && !m.expired && <StatusPill status="LOW_STOCK" />}
                        {!m.low_stock && !m.out_of_stock && !m.expired && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                            In Stock ({m.stock})
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      disabled={disabled}
                      onClick={() => { addToCart(m, 1); toast(`Added ${m.name} to cart`); }}
                      className="w-full"
                    >
                      {disabled ? 'Unavailable' : 'Add to Cart'}
                    </Button>
                  </Card>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button variant="secondary" disabled={page <= 1} onClick={() => loadMeds(page - 1)}>Prev</Button>
              <span className="text-xs self-center font-semibold">Page {page} / {totalPages}</span>
              <Button variant="secondary" disabled={page >= totalPages} onClick={() => loadMeds(page + 1)}>Next</Button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Cart ({cart.length})</h2>
            {!cart.length ? (
              <p className="text-sm text-slate-500">Your cart is empty.</p>
            ) : (
              <div className="space-y-3">
                {cart.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div>
                      <div className="font-semibold">{c.name}</div>
                      <div className="text-slate-500">₹{c.price} each</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => updateCartQty(c.id, c.qty - 1)} className="w-6 h-6 rounded border border-slate-300 dark:border-slate-600">-</button>
                      <span className="w-5 text-center font-semibold">{c.qty}</span>
                      <button onClick={() => updateCartQty(c.id, c.qty + 1)} className="w-6 h-6 rounded border border-slate-300 dark:border-slate-600">+</button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-sm pt-1">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
                <Button variant="navy" onClick={checkout} className="w-full py-2.5">
                  Checkout -&gt;
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Recent Orders</h2>
            {!orders.length ? (
              <p className="text-xs text-slate-500">No orders yet.</p>
            ) : (
              <div className="space-y-2.5">
                {orders.map((o) => (
                  <div key={o.id} className="p-2.5 rounded-lg bg-slate-50/90 dark:bg-[#0D232E]/80 border border-slate-200/70 dark:border-teal-400/20 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Order #{o.id}</span>
                      <StatusPill status={o.status} />
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">₹{o.total_amount} • {(o.items || []).map((i) => `${i.medicine_name} x${i.qty}`).join(', ')}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
