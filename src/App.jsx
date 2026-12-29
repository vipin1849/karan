import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { api, arr, obj, money, fmtDate, getServer, setServer, productImg, imgFallback, slugify, COMPANY, DEFAULT_SETTINGS, statusLabel, MAP_NOTE, SECTIONS, sectionOf, sectionLabel, parsePackWeight } from './api';
import { setUser, setView, setData, setDemo } from './store';
import MapView from './MapView';

const STATUSES = ['confirmed', 'processed', 'packed', 'picked_up', 'shipped', 'out_for_delivery', 'reached', 'delivered', 'cancelled'];
const GODOWN = { name: 'Karan Royal Godown, Utrawali', latitude: 28.406, longitude: 77.849 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const demoMonthly = MONTHS.map((label, i) => ({ month: i + 1, label, sales: [182000, 196500, 214000, 228750, 241000, 259500, 274000, 268250, 289000, 312500, 334000, 361750][i], orders: 42 + i * 4 }));

const DEMO = {
  dashboard: {
    clients_total: 128, clients_logged_in_today: 23, total_orders: 486, today_orders: 14,
    total_sales: 3128000, today_revenue: 58450, pending_amount: 18400, total_products: 171, monthly_sales: demoMonthly,
  },
  orders: [
    { id: 101, shop_name: 'Sharma Dairy & Kirana', client_name: 'Ramesh Sharma', items: [{ name: 'Buffalo Milk', quantity: 40, pack_size: '1 L', image_url: '/images/products/buffalo-milk.png' }, { name: 'Paneer', quantity: 10, pack_size: '1 kg', image_url: '/images/products/paneer.png' }], total_amount: 6120, payment_method: 'UPI', payment_status: 'paid', status: 'out_for_delivery', otp: '4821', otp_verified: false, otp_attempts: 0, created_at: new Date(Date.now() - 2 * 3600e3).toISOString() },
    { id: 102, shop_name: 'Gupta General Store', client_name: 'Suresh Gupta', items: [{ name: 'Dahi Curd', quantity: 60, pack_size: '400 g', image_url: '/images/products/dahi-curd.png' }], total_amount: 2520, payment_method: 'Cash', payment_status: 'pending', status: 'confirmed', otp: '7315', otp_verified: false, otp_attempts: 1, created_at: new Date(Date.now() - 5 * 3600e3).toISOString() },
    { id: 103, shop_name: 'Royal Sweets', client_name: 'Anil Kumar', items: [{ name: 'Desi Ghee', quantity: 5, pack_size: '1 L', image_url: '/images/products/desi-ghee.png' }], total_amount: 3100, payment_method: 'Online', payment_status: 'paid', status: 'delivered', otp: '9052', otp_verified: true, otp_attempts: 1, otp_verified_at: new Date(Date.now() - 26 * 3600e3).toISOString(), created_at: new Date(Date.now() - 28 * 3600e3).toISOString() },
    { id: 104, shop_name: 'Verma Provision Store', client_name: 'Manoj Verma', items: [{ name: 'Atta Whole Wheat Flour', quantity: 4, pack_size: '10 kg', image_url: '/images/products/atta-whole-wheat-flour.png' }], total_amount: 1540, payment_method: 'Cash', payment_status: 'pending', status: 'cancelled', cancel_reason: 'Shop closed today', otp: '2210', otp_verified: false, otp_attempts: 0, created_at: new Date(Date.now() - 50 * 3600e3).toISOString() },
  ],
  clients: [
    { id: 1, shop_name: 'Sharma Dairy & Kirana', name: 'Ramesh Sharma', phone: '9812345670', email: 'sharma@example.com', address: 'Main Market, Bulandshahr', delivered_count: 18, confirmed_count: 2, cancelled_count: 1, total_orders: 21, last_login_at: new Date().toISOString() },
    { id: 2, shop_name: 'Gupta General Store', name: 'Suresh Gupta', phone: '9723456781', email: 'gupta@example.com', address: 'Utrawali, Bulandshahr', delivered_count: 11, confirmed_count: 1, cancelled_count: 0, total_orders: 12, last_login_at: new Date(Date.now() - 86400e3).toISOString() },
    { id: 3, shop_name: 'Royal Sweets', name: 'Anil Kumar', phone: '9634567892', email: 'royal@example.com', address: 'Aurangabad Road, Bulandshahr', delivered_count: 26, confirmed_count: 0, cancelled_count: 2, total_orders: 28 },
  ],
  products: [
    { id: 1, name: 'Paneer', category: 'Dairy', pack_size: '1 kg', pack_weight_kg: 1, price: 340, mrp: 380, unit: 'pack', stock: 120, image_url: '/images/products/paneer.png' },
    { id: 2, name: 'Desi Ghee', category: 'Ghee', pack_size: '1 kg', pack_weight_kg: 1, price: 640, mrp: 770, unit: 'jar', stock: 80, image_url: '/images/products/desi-ghee.png' },
    { id: 3, name: 'Buffalo Milk', category: 'Dairy', pack_size: '1 L', pack_weight_kg: 1, price: 63, mrp: 76, unit: 'pack', stock: 500, image_url: '/images/products/buffalo-milk.png' },
    { id: 4, name: 'Atta Whole Wheat Flour', category: 'Atta & Flour', pack_size: '10 kg', pack_weight_kg: 10, price: 410, mrp: 490, unit: 'bag', stock: 200, image_url: '/images/products/atta-whole-wheat-flour.png' },
    { id: 5, name: 'Choker Wheat Bran', category: 'Pashu Aahar', pack_size: '1 kg', pack_weight_kg: 1, price: 22, mrp: 27, unit: 'pack', stock: 100, image_url: '/images/products/choker-wheat-bran.png' },
    { id: 6, name: 'Sarso Khal Mustard Cake', category: 'Pashu Aahar', pack_size: '25 kg', pack_weight_kg: 25, price: 750, mrp: 900, unit: 'bag', stock: 60, image_url: '/images/products/sarso-khal-mustard-cake.png' },
    { id: 7, name: 'Pashu Aahar Pellets', category: 'Pashu Aahar', pack_size: '50 kg', pack_weight_kg: 50, price: 1175, mrp: 1410, unit: 'bag', stock: 40, image_url: '/images/products/pashu-aahar-pellets.png' },
    { id: 8, name: 'Bhusa Wheat Straw', category: 'Pashu Aahar', pack_size: '25 kg', pack_weight_kg: 25, price: 190, mrp: 230, unit: 'bag', stock: 80, image_url: '/images/products/bhusa-wheat-straw.png' },
    { id: 9, name: 'Distilled Water', category: 'Water', pack_size: '1 L', pack_weight_kg: 1, price: 40, mrp: 50, unit: 'bottle', stock: 200, image_url: '/images/products/distilled-water.png' },
    { id: 10, name: 'Distilled Water', category: 'Water', pack_size: '20 L', pack_weight_kg: 20, price: 450, mrp: 540, unit: 'jar', stock: 50, image_url: '/images/products/distilled-water.png' },
    { id: 11, name: 'Atta Whole Wheat Flour', category: 'Atta & Flour', pack_size: '1 Quintal (100 kg)', pack_weight_kg: 100, price: 3900, mrp: 4680, unit: 'bag', stock: 10, image_url: '/images/products/atta-whole-wheat-flour.png' },
    { id: 12, name: 'Atta Whole Wheat Flour', category: 'Atta & Flour', pack_size: '10 Ton (10000 kg)', pack_weight_kg: 10000, price: 355000, mrp: 426000, unit: 'bag', stock: 5, image_url: '/images/products/atta-whole-wheat-flour.png' },
    { id: 13, name: 'Sarso Oil Mustard Oil', category: 'Cooking Oil', pack_size: '200 L Drum', pack_weight_kg: 200, price: 28500, mrp: 34200, unit: 'drum', stock: 10, image_url: '/images/products/sarso-oil-mustard-oil.png' },
    { id: 14, name: 'Pashu Aahar Pellets', category: 'Pashu Aahar', pack_size: '1 Ton (1000 kg)', pack_weight_kg: 1000, price: 21500, mrp: 25800, unit: 'bag', stock: 5, image_url: '/images/products/pashu-aahar-pellets.png' },
  ],
  production: [
    { product_name: 'Buffalo Milk', total_quantity: 40, unit: 'L', orders_count: 1 },
    { product_name: 'Paneer', total_quantity: 10, unit: 'kg', orders_count: 1 },
    { product_name: 'Dahi Curd', total_quantity: 60, unit: 'pcs', orders_count: 1 },
  ],
  settings: { ...DEFAULT_SETTINGS },
};
const demoTracking = () => ([
  { id: 101, status: 'out_for_delivery', godown: GODOWN, shop: { name: 'Sharma Dairy & Kirana', latitude: 28.43, longitude: 77.88 }, partner: { name: 'Ramesh Kumar', mobile: COMPANY.phone, vehicle_number: 'UP13 AB 1234', latitude: 28.418, longitude: 77.865 }, eta_minutes: 14, distance_km: 3.2, current_area: 'Aurangabad Road' },
  { id: 102, status: 'packed', godown: GODOWN, shop: { name: 'Gupta General Store', latitude: 28.39, longitude: 77.83 }, partner: { name: 'Sunil Yadav', mobile: COMPANY.phone, vehicle_number: 'UP13 CD 5678', latitude: 28.401, longitude: 77.843 }, eta_minutes: 22, distance_km: 4.6, current_area: 'Utrawali' },
]);

const itemsText = (o) => Array.isArray(o.items)
  ? o.items.map((i) => `${i.name || i.product_name || 'Item'} × ${i.quantity || i.qty || 1}${i.pack_size ? ' (' + i.pack_size + ')' : ''}`).join(', ')
  : (o.items_summary || o.items || '-');
const amt = (o) => o.total_amount ?? o.total ?? o.amount ?? 0;
const shopOf = (o) => o.shop_name || o.client_name || o.customer_name || o.client?.shop_name || o.user?.shop_name || `Client #${o.client_id || o.user_id || ''}`;
const countsOf = (c, orders = []) => ({
  delivered: c?.delivered_count ?? c?.delivered ?? orders.filter((o) => o.status === 'delivered').length,
  confirmed: c?.confirmed_count ?? c?.confirmed ?? orders.filter((o) => ['confirmed', 'processed', 'packed', 'out_for_delivery'].includes(String(o.status).toLowerCase())).length,
  cancelled: c?.cancelled_count ?? c?.cancelled ?? orders.filter((o) => String(o.status).toLowerCase() === 'cancelled').length,
  total: c?.total_orders ?? c?.total ?? orders.length,
});
function normalizeTrackingOrder(t) {
  const o = t.order || t;
  const godown = t.godown || o.godown || GODOWN;
  const shop = t.shop || o.shop || {
    name: shopOf(o),
    latitude: o.shop_latitude ?? o.delivery_latitude ?? o.latitude ?? 28.43,
    longitude: o.shop_longitude ?? o.delivery_longitude ?? o.longitude ?? 77.88,
  };
  const p = t.partner || o.partner || t.driver || {};
  return {
    id: o.id ?? t.order_id ?? t.id,
    status: t.status || o.status || 'out_for_delivery',
    godown: { ...godown, latitude: Number(godown.latitude), longitude: Number(godown.longitude) },
    shop: { ...shop, latitude: Number(shop.latitude), longitude: Number(shop.longitude) },
    partner: {
      name: p.name || t.partner_name || 'Delivery Partner',
      mobile: p.mobile || p.phone || t.partner_mobile || '',
      vehicle_number: p.vehicle_number || p.vehicle || t.vehicle_number || '',
      latitude: Number(p.latitude ?? t.partner_latitude ?? t.driver_latitude ?? godown.latitude),
      longitude: Number(p.longitude ?? t.partner_longitude ?? t.driver_longitude ?? godown.longitude),
    },
    eta_minutes: t.eta_minutes ?? o.eta_minutes ?? null,
    distance_km: t.distance_km ?? null,
    current_area: t.current_area || '',
  };
}

export default function App() {
  const dispatch = useDispatch();
  const s = useSelector((x) => x.app);
  const [email, setEmail] = useState('owner@karanroyal.in');
  const [password, setPassword] = useState('Owner@123');
  const [server, setServerInput] = useState(getServer());
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [product, setProduct] = useState({ name: '', category: 'Dairy', pack_size: '', pack_weight_kg: '', price: '', mrp: '', unit: 'pack', stock: '', description: '', image_url: '' });
  const [prodCat, setProdCat] = useState('All');
  const [prodSection, setProdSection] = useState('all');
  const [editId, setEditId] = useState(null);
  const [chatClient, setChatClient] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [assign, setAssign] = useState({});
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS, ...(s.settings || {}) });
  const [clientDetail, setClientDetail] = useState(null);
  const [clientForm, setClientForm] = useState(null); // null | {id?,...}
  const [tracking, setTracking] = useState([]);
  const [trackSel, setTrackSel] = useState('all');
  const companyName = settings.company_name || COMPANY.name;
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 4000); };

  async function loadAll() {
    const calls = [['dashboard', '/api/owner/dashboard'], ['orders', '/api/owner/orders'], ['clients', '/api/owner/clients'],
      ['products', '/api/owner/products?limit=500'], ['production', '/api/owner/production-summary'], ['settings', '/api/settings/public']];
    const out = {};
    await Promise.all(calls.map(async ([k, path]) => {
      try {
        const d = await api(path);
        if (k === 'orders') out.orders = arr(d, 'orders');
        else if (k === 'clients') out.clients = arr(d, 'clients', 'customers', 'users');
        else if (k === 'products') out.products = arr(d, 'products');
        else if (k === 'production') out.production = arr(d, 'production', 'summary', 'items');
        else if (k === 'settings') { out.settings = obj(d).settings || obj(d); setSettings((p) => ({ ...p, ...out.settings })); }
        else out.dashboard = obj(d).dashboard || obj(d);
      } catch (e) { console.warn(k, e.message); }
    }));
    dispatch(setData(out));
  }
  useEffect(() => {
    api('/api/settings/public').then((d) => setSettings((p) => ({ ...p, ...(obj(d).settings || obj(d)) }))).catch(() => {});
    const q = new URLSearchParams(location.search);
    if (q.get('demo')) { demoPreview(); if (q.get('screen')) dispatch(setView(q.get('screen'))); }
    else if (s.user && !s.demo) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { document.title = `${companyName} — Owner Dashboard`; }, [companyName]);
  useEffect(() => { if (s.settings && Object.keys(s.settings).length) setSettings((p) => ({ ...p, ...s.settings })); }, [s.settings]);

  // Live tracking: poll every 5 seconds while the view is open.
  useEffect(() => {
    if (s.view !== 'tracking' || !s.user) return;
    let stop = false;
    const load = async () => {
      if (s.demo) {
        setTracking((prev) => {
          const base = prev.length ? prev : demoTracking();
          return base.map((o) => ({
            ...o,
            eta_minutes: Math.max(1, (o.eta_minutes || 15) - 1),
            partner: {
              ...o.partner,
              latitude: o.partner.latitude + (o.shop.latitude - o.partner.latitude) * 0.1,
              longitude: o.partner.longitude + (o.shop.longitude - o.partner.longitude) * 0.1,
            },
          }));
        });
        return;
      }
      try {
        const d = await api('/api/owner/tracking');
        if (!stop) setTracking(arr(d, 'orders', 'tracking').map(normalizeTrackingOrder));
      } catch {
        // Fallback: derive from active orders until the endpoint is live.
        if (!stop) setTracking(s.orders.filter((o) => !['delivered', 'cancelled'].includes(String(o.status).toLowerCase())).map(normalizeTrackingOrder));
      }
    };
    load();
    const id = setInterval(load, 5000);
    return () => { stop = true; clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.view, s.demo, s.user]);

  async function login(e) {
    e.preventDefault(); setErr(''); setServer(server);
    try {
      const d = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      const token = d.token || d.data?.token || d.access_token;
      const user = d.user || d.data?.user || { email, role: 'owner' };
      if (token) localStorage.setItem('kr_token', token);
      localStorage.setItem('kr_user', JSON.stringify(user));
      dispatch(setDemo(false)); dispatch(setUser(user)); setTimeout(loadAll, 50);
    } catch (ex) { setErr(ex.message + ' — Is the backend running? Check Server Settings, or open Demo Preview.'); }
  }
  function demoPreview() {
    setServer(server);
    dispatch(setData(DEMO)); setSettings(DEMO.settings); setTracking(demoTracking());
    dispatch(setDemo(true)); dispatch(setUser({ name: 'Vipin Kumar (Demo Preview)', email }));
  }
  function logout() {
    localStorage.removeItem('kr_token'); localStorage.removeItem('kr_user');
    dispatch(setUser(null)); dispatch(setDemo(false)); setClientDetail(null);
  }

  async function orderStatus(o, status) {
    if (s.demo) { dispatch(setData({ orders: s.orders.map((x) => (x.id === o.id ? { ...x, status } : x)) })); return; }
    try { await api(`/api/owner/orders/${o.id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }); flash(`Order #${o.id} → ${statusLabel(status)}`); loadAll(); }
    catch (e) { alert(e.message); }
  }
  async function assignPartner(o) {
    const pid = assign[o.id];
    if (!pid) return alert('Enter the delivery partner ID');
    if (s.demo) { flash(`Demo: Order #${o.id} assigned to partner ${pid}`); return; }
    try { await api(`/api/owner/orders/${o.id}/assign`, { method: 'POST', body: JSON.stringify({ delivery_partner_id: Number(pid) || pid }) }); flash('Delivery partner assigned'); loadAll(); }
    catch (e) { alert(e.message); }
  }
  async function deleteOrder(o) {
    if (!confirm(`Delete order #${o.id} permanently?`)) return;
    if (s.demo) { dispatch(setData({ orders: s.orders.filter((x) => x.id !== o.id) })); return; }
    try { await api(`/api/owner/orders/${o.id}`, { method: 'DELETE' }); flash(`Order #${o.id} deleted`); loadAll(); }
    catch (e) { alert(e.message); }
  }

  async function openClient(c) {
    const fallbackOrders = s.orders.filter((o) => (o.client_id ?? o.user_id) == c.id || shopOf(o) === (c.shop_name || c.name));
    setClientDetail({ customer: c, counts: countsOf(c, fallbackOrders), orders: fallbackOrders });
    dispatch(setView('customer-detail'));
    if (!s.demo) {
      try {
        const d = await api(`/api/owner/clients/${c.id}`);
        const customer = d.customer || d.client || obj(d).customer || c;
        const orders = arr(d, 'orders');
        setClientDetail({ customer, counts: d.counts ? countsOf(d.counts, orders) : countsOf(customer, orders), orders });
      } catch { /* keep list-based detail */ }
    }
  }
  async function saveClient(e) {
    e.preventDefault();
    const f = clientForm;
    if (s.demo) {
      const c = { ...f, id: f.id || Date.now(), delivered_count: f.delivered_count || 0, confirmed_count: 0, cancelled_count: 0, total_orders: f.total_orders || 0 };
      dispatch(setData({ clients: f.id ? s.clients.map((x) => (x.id === f.id ? c : x)) : [...s.clients, c] }));
      setClientForm(null); flash(f.id ? 'Customer updated' : 'Customer added'); return;
    }
    try {
      if (f.id) await api(`/api/owner/clients/${f.id}`, { method: 'PUT', body: JSON.stringify(f) });
      else await api('/api/owner/clients', { method: 'POST', body: JSON.stringify(f) });
      setClientForm(null); flash(f.id ? 'Customer updated' : 'Customer added (no registration needed)'); loadAll();
    } catch (ex) { alert(ex.message); }
  }
  async function blockClient(c) {
    const blocked = !(c.is_blocked || c.blocked);
    if (s.demo) { dispatch(setData({ clients: s.clients.map((x) => (x.id === c.id ? { ...x, is_blocked: blocked } : x)) })); return; }
    try { await api(`/api/owner/clients/${c.id}/block`, { method: 'POST', body: JSON.stringify({ blocked, is_blocked: blocked }) }); flash(blocked ? 'Customer blocked' : 'Customer unblocked'); loadAll(); }
    catch (e) { alert(e.message); }
  }
  async function deleteClient(c) {
    if (!confirm(`Delete customer ${c.shop_name || c.name}?`)) return;
    if (s.demo) { dispatch(setData({ clients: s.clients.filter((x) => x.id !== c.id) })); return; }
    try { await api(`/api/owner/clients/${c.id}`, { method: 'DELETE' }); flash('Customer deleted'); loadAll(); }
    catch (e) { alert(e.message); }
  }

  async function saveProduct(e) {
    e.preventDefault();
    const body = {
      ...product, price: Number(product.price), mrp: Number(product.mrp || product.price), stock: Number(product.stock || 0),
      pack_weight_kg: Number(product.pack_weight_kg) || parsePackWeight(product.pack_size) || 1,
      image_url: product.image_url || `/images/products/${slugify(product.name)}.png`,
    };
    if (s.demo) {
      const p = { ...body, id: editId || Date.now() };
      dispatch(setData({ products: editId ? s.products.map((x) => (x.id === editId ? p : x)) : [...s.products, p] }));
    } else {
      try {
        if (editId) await api(`/api/owner/products/${editId}`, { method: 'PUT', body: JSON.stringify(body) });
        else await api('/api/owner/products', { method: 'POST', body: JSON.stringify(body) });
        loadAll();
      } catch (ex) { alert(ex.message); return; }
    }
    setProduct({ name: '', category: 'Dairy', pack_size: '', pack_weight_kg: '', price: '', mrp: '', unit: 'pack', stock: '', description: '', image_url: '' });
    setEditId(null); flash('Product saved');
  }
  async function deleteProduct(p) {
    if (!confirm(`Delete ${p.name}?`)) return;
    if (s.demo) { dispatch(setData({ products: s.products.filter((x) => x.id !== p.id) })); return; }
    try { await api(`/api/owner/products/${p.id}`, { method: 'DELETE' }); loadAll(); } catch (e) { alert(e.message); }
  }

  async function saveSettings(e) {
    e.preventDefault(); setServer(server);
    const payload = {
      ...settings,
      shop_min_order_amount: Number(settings.shop_min_order_amount ?? settings.min_order_amount ?? 500),
      dealer_min_order_amount: Number(settings.dealer_min_order_amount ?? 5000),
      dealer_max_order_amount: Number(settings.dealer_max_order_amount ?? 1000000000),
      upi_discount_percent: Number(settings.upi_discount_percent ?? 2),
      history_auto_delete_days: Number(settings.history_auto_delete_days || 30),
      godown_latitude: Number(settings.godown_latitude), godown_longitude: Number(settings.godown_longitude),
      cash_enabled: !!(settings.cash_enabled ?? settings.payment_cash_enabled),
      upi_enabled: !!(settings.upi_enabled ?? settings.payment_upi_enabled),
      online_enabled: !!(settings.online_enabled ?? settings.payment_online_enabled),
    };
    payload.payment_cash_enabled = payload.cash_enabled;
    payload.payment_upi_enabled = payload.upi_enabled;
    payload.payment_online_enabled = payload.online_enabled;
    if (s.demo) { setSettings(payload); flash('Demo: Settings saved (preview). Company name updates everywhere.'); return; }
    try {
      await api('/api/owner/settings', { method: 'PUT', body: JSON.stringify({ settings: payload, ...payload }) });
      flash('Settings saved ✓'); loadAll();
    } catch (ex) { alert(ex.message); }
  }

  async function openChat(c) {
    setChatClient(c); dispatch(setView('chat'));
    if (s.demo) {
      setMessages([
        { id: 1, message: 'Sir, please send 40 litres of milk tomorrow morning.', sender_role: 'client' },
        { id: 2, message: 'Yes, we will deliver by 6 AM.', sender_role: 'owner' },
      ]);
      return;
    }
    try { const d = await api(`/api/owner/messages/${c.id}`); setMessages(arr(d, 'messages')); }
    catch (e) { setMessages([]); alert(e.message); }
  }
  async function sendChat() {
    if (!chatText.trim() || !chatClient) return;
    if (s.demo) { setMessages([...messages, { id: Date.now(), message: chatText, sender_role: 'owner' }]); setChatText(''); return; }
    try { await api(`/api/owner/messages/${chatClient.id}`, { method: 'POST', body: JSON.stringify({ message: chatText }) }); setChatText(''); openChat(chatClient); }
    catch (e) { alert(e.message); }
  }

  if (!s.user) return <div className="loginwrap"><form className="logincard" onSubmit={login}>
    <div className="text-center mb-3"><div style={{ fontSize: 44 }}>👑</div>
      <h3 className="brand" style={{ color: '#5b0f1a' }}>{companyName}</h3>
      <div className="text-muted">{settings.address || COMPANY.place}<br />Owner Dashboard • {COMPANY.owner} • {settings.phone || COMPANY.phone}</div></div>
    {err && <div className="alert alert-danger">{err}</div>}
    <label className="form-label fw-bold">Email</label>
    <input className="form-control mb-2" value={email} onChange={(e) => setEmail(e.target.value)} />
    <label className="form-label fw-bold">Password</label>
    <input type="password" className="form-control mb-3" value={password} onChange={(e) => setPassword(e.target.value)} />
    <button className="btn btn-maroon w-100 py-2 fw-bold">Login</button>
    <button type="button" className="btn btn-gold w-100 py-2 mt-2" onClick={demoPreview}>Open Demo Preview</button>
    <hr /><label className="form-label fw-bold">Server Settings (API Base)</label>
    <input className="form-control" value={server} onChange={(e) => setServerInput(e.target.value)} placeholder="http://localhost:5100" />
    <small className="text-muted">Demo: owner@karanroyal.in / Owner@123</small>
  </form></div>;

  const d = s.dashboard || {};
  const clientsTotal = d.clients_total ?? d.total_clients ?? s.clients.length;
  const loggedInToday = d.clients_logged_in_today ?? d.logged_in_today ?? '—';
  const ordersTotal = d.total_orders ?? d.orders_total ?? s.orders.length;
  const salesTotal = d.total_sales ?? d.sales_total ?? d.today_revenue ?? s.orders.reduce((a, o) => a + Number(amt(o)), 0);
  const monthlyRaw = Array.isArray(d.monthly_sales) && d.monthly_sales.length ? d.monthly_sales : (s.demo ? demoMonthly : []);
  const monthly = MONTHS.map((label, i) => {
    const m = monthlyRaw.find((x) => x.label === label || Number(x.month) === i + 1) || monthlyRaw[i] || {};
    return { label: m.label || label, sales: Number(m.sales ?? m.amount ?? m.revenue ?? 0), orders: Number(m.orders ?? m.orders_count ?? 0) };
  });
  const maxSales = Math.max(1, ...monthly.map((m) => m.sales));
  const nav = [['dashboard', '🏠 Dashboard'], ['orders', '🧾 Orders'], ['customers', '🏪 Customers'], ['products', '📦 Products'],
    ['production', '🏭 Production'], ['tracking', '🗺️ Live Tracking'], ['chat', '💬 Chat'], ['settings', '⚙️ Settings']];
  const view = s.view === 'clients' ? 'customers' : s.view === 'map' ? 'tracking' : s.view;
  const shownTracking = trackSel === 'all' ? tracking : tracking.filter((o) => String(o.id) === trackSel);
  const godown = {
    name: settings.godown_name || GODOWN.name,
    latitude: Number(settings.godown_latitude || GODOWN.latitude),
    longitude: Number(settings.godown_longitude || GODOWN.longitude),
  };

  const productCategories = ['All', ...new Set(s.products.map((p) => p.category || 'General'))];
  const shownProducts = s.products.filter((p) =>
    (prodCat === 'All' || (p.category || 'General') === prodCat) &&
    (prodSection === 'all' || sectionOf(p) === prodSection));

  const ordersTable = (
    <div className="cardx"><h4 className="fw-bold" style={{ color: '#5b0f1a' }}>🧾 Orders</h4>
      <div className="table-responsive"><table className="table align-middle">
        <thead><tr><th>#</th><th>Shop</th><th>Items</th><th>Amount</th><th>Payment</th><th>Status</th><th>Delivery OTP</th><th>Assign Partner</th><th></th></tr></thead>
        <tbody>{s.orders.map((o) => {
          const first = (o.items || [])[0];
          return <tr key={o.id}>
            <td>{o.id}<br /><small className="text-muted">{fmtDate(o.created_at)}</small></td>
            <td>{first && <img src={productImg(first)} onError={imgFallback} alt="" className="thumb me-2" />}<b>{shopOf(o)}</b></td>
            <td>{itemsText(o)}{o.cancel_reason && <div className="small text-danger">Cancel reason: {o.cancel_reason}</div>}</td>
            <td><b>{money(amt(o))}</b></td>
            <td>{o.payment_method || '-'}<br /><small>{o.payment_status || ''}</small></td>
            <td><select className="form-select form-select-sm" value={String(o.status || 'confirmed').toLowerCase()} onChange={(e) => orderStatus(o, e.target.value)}>
              {[...new Set([String(o.status || 'confirmed').toLowerCase(), ...STATUSES])].map((x) => <option key={x} value={x}>{statusLabel(x)}</option>)}
            </select></td>
            <td>{o.otp || o.delivery_otp || '—'}<br />
              <small className={o.otp_verified ? 'text-success fw-bold' : 'text-muted'}>
                {o.otp_verified ? `✓ Verified ${o.otp_verified_at ? fmtDate(o.otp_verified_at) : ''}` : 'Not verified'}
                {o.otp_attempts != null ? ` • Attempts: ${o.otp_attempts}` : ''}</small></td>
            <td><div className="input-group input-group-sm" style={{ minWidth: 150 }}>
              <input className="form-control" placeholder="Partner ID" value={assign[o.id] || ''} onChange={(e) => setAssign({ ...assign, [o.id]: e.target.value })} />
              <button className="btn btn-maroon" onClick={() => assignPartner(o)}>Assign</button></div></td>
            <td><button className="btn btn-sm btn-outline-danger" onClick={() => deleteOrder(o)}>Delete</button></td>
          </tr>;
        })}
        {!s.orders.length && <tr><td colSpan="9" className="text-muted">No orders yet</td></tr>}</tbody></table></div></div>
  );

  return <div>
    <header className="topbar py-3 px-4 d-flex flex-wrap justify-content-between align-items-center">
      <div><span style={{ fontSize: 28 }}>👑</span> <span className="brand fs-4">{companyName}</span>
        <div className="small">{settings.address || COMPANY.place} • {COMPANY.owner} • {settings.phone || COMPANY.phone} • UPI: {settings.upi_id || COMPANY.upi}</div></div>
      <div className="d-flex gap-2 align-items-center">
        <span className="badge bg-warning text-dark">{s.demo ? 'DEMO PREVIEW' : 'LIVE'}</span>
        <span className="fw-bold">{s.user.name || s.user.email}</span>
        <button className="btn btn-sm btn-gold" onClick={() => (s.demo ? demoPreview() : loadAll())}>↻ Refresh</button>
        <button className="btn btn-sm btn-outline-light" onClick={logout}>Logout</button></div>
    </header>
    <div className="row g-0">
      <aside className="col-md-3 col-lg-2 sidebar p-3">
        {nav.map(([k, label]) => <button key={k} className={view === k || (k === 'customers' && view === 'customer-detail') ? 'active' : ''}
          onClick={() => dispatch(setView(k))}>{label}</button>)}
        <div className="text-light small mt-4 px-2">Server:<br />{getServer()}</div>
      </aside>
      <main className="col-md-9 col-lg-10 p-4">
        {msg && <div className="alert alert-success">{msg}</div>}

        {view === 'dashboard' && <>
          <div className="row g-3 mb-4">
            {[['👥 Clients Registered', clientsTotal], ['🟢 Logged In Today', loggedInToday], ['🧾 Total Orders', ordersTotal],
              ['💰 Total Sales', money(salesTotal)], ['📅 Today Orders', d.today_orders ?? '—'], ['💸 Due / Pending', money(d.pending_amount ?? 0)]]
              .map(([t, v]) => <div className="col-6 col-lg-2" key={t}><div className="cardx h-100"><div className="text-muted fw-bold small">{t}</div><div className="big">{v}</div></div></div>)}
          </div>
          <div className="cardx mb-4">
            <h4 className="fw-bold" style={{ color: '#5b0f1a' }}>📊 Monthly Sales (Last 12 Months)</h4>
            <div className="sales-chart">
              {monthly.map((m) => <div className="sales-col" key={m.label} title={`${m.label}: ${money(m.sales)} • ${m.orders} orders`}>
                <div className="sales-value">{m.sales ? '₹' + (m.sales >= 100000 ? (m.sales / 100000).toFixed(1) + 'L' : Math.round(m.sales / 1000) + 'k') : '0'}</div>
                <div className="sales-bar" style={{ height: `${Math.max(2, (m.sales / maxSales) * 100)}%` }} />
                <div className="sales-label">{m.label}</div>
                <div className="sales-orders">{m.orders} orders</div>
              </div>)}
            </div>
          </div>
          {ordersTable}
        </>}

        {view === 'orders' && ordersTable}

        {view === 'customers' && <>
          <div className="d-flex flex-wrap align-items-center mb-3">
            <h4 className="fw-bold mb-0" style={{ color: '#5b0f1a' }}>🏪 Customers ({s.clients.length})</h4>
            <button className="btn btn-maroon ms-auto" onClick={() => setClientForm({ name: '', shop_name: '', phone: '', email: '', password: '', address: '', area: '', city: 'Bulandshahr', pincode: '' })}>➕ Add Customer</button>
          </div>
          {clientForm && <div className="cardx mb-3"><h5 className="fw-bold">{clientForm.id ? 'Edit Customer' : 'Add Customer (without registration)'}</h5>
            <form className="row g-2" onSubmit={saveClient}>
              {[['name', 'Customer Name *', 'col-md-4'], ['shop_name', 'Shop Name', 'col-md-4'], ['phone', 'Mobile Number *', 'col-md-4'],
                ['email', 'Email', 'col-md-4'], ['password', clientForm.id ? 'New Password (optional)' : 'Password (optional)', 'col-md-4'],
                ['address', 'Shop Address', 'col-md-4'], ['area', 'Area', 'col-md-4'], ['city', 'City', 'col-md-4'], ['pincode', 'Pincode', 'col-md-4']]
                .map(([k, ph, cls]) => <div className={cls} key={k}>
                  <input className="form-control" type={k === 'password' ? 'password' : 'text'} placeholder={ph} required={k === 'name' || k === 'phone'}
                    value={clientForm[k] || ''} onChange={(e) => setClientForm({ ...clientForm, [k]: e.target.value })} /></div>)}
              <div className="col-12 d-flex gap-2">
                <button className="btn btn-maroon">{clientForm.id ? 'Update Customer' : 'Add Customer'}</button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => setClientForm(null)}>Cancel</button></div>
            </form></div>}
          <div className="cardx"><div className="table-responsive"><table className="table align-middle">
            <thead><tr><th>Customer / Shop</th><th>Phone</th><th>Address</th><th>Delivered</th><th>Confirmed</th><th>Cancelled</th><th>Total</th><th>Actions</th></tr></thead>
            <tbody>{s.clients.map((c) => {
              const n = countsOf(c, s.orders.filter((o) => (o.client_id ?? o.user_id) == c.id));
              const blocked = c.is_blocked || c.blocked;
              return <tr key={c.id}>
                <td><button className="btn btn-link p-0 fw-bold text-start" onClick={() => openClient(c)}>{c.shop_name || c.name}</button>
                  <div className="small text-muted">{c.name}{blocked ? <span className="badge text-bg-danger ms-2">Blocked</span> : null}</div></td>
                <td>{c.phone || '-'}</td><td>{c.address || c.city || '-'}</td>
                <td><span className="badge text-bg-success">{n.delivered}</span></td>
                <td><span className="badge text-bg-warning">{n.confirmed}</span></td>
                <td><span className="badge text-bg-danger">{n.cancelled}</span></td>
                <td><b>{n.total}</b></td>
                <td><div className="d-flex gap-1 flex-wrap">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => setClientForm({ ...c, password: '' })}>Edit</button>
                  <button className="btn btn-sm btn-outline-warning" onClick={() => blockClient(c)}>{blocked ? 'Unblock' : 'Block'}</button>
                  <button className="btn btn-sm btn-gold" onClick={() => openChat(c)}>💬 Chat</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => deleteClient(c)}>Delete</button>
                </div></td></tr>;
            })}
            {!s.clients.length && <tr><td colSpan="8" className="text-muted">No customers yet</td></tr>}</tbody></table></div></div>
        </>}

        {view === 'customer-detail' && clientDetail && <>
          <button className="btn btn-link px-0" onClick={() => dispatch(setView('customers'))}>← Back to Customers</button>
          <div className="cardx mb-3">
            <h4 className="fw-bold" style={{ color: '#5b0f1a' }}>{clientDetail.customer.shop_name || clientDetail.customer.name}</h4>
            <p className="mb-3">{clientDetail.customer.name} • {clientDetail.customer.phone || ''} • {clientDetail.customer.email || ''}<br />
              {[clientDetail.customer.address, clientDetail.customer.area, clientDetail.customer.city, clientDetail.customer.pincode].filter(Boolean).join(', ')}</p>
            <div className="row g-3">
              {[['✅ Delivered Orders', clientDetail.counts.delivered], ['🟡 Confirmed / Active', clientDetail.counts.confirmed],
                ['❌ Cancelled Orders', clientDetail.counts.cancelled], ['🧾 Total Orders', clientDetail.counts.total]]
                .map(([t, v]) => <div className="col-6 col-md-3" key={t}><div className="border rounded p-3 text-center">
                  <div className="text-muted fw-bold small">{t}</div><div className="big">{v}</div></div></div>)}
            </div>
          </div>
          <div className="cardx"><h5 className="fw-bold">Order History</h5>
            <div className="table-responsive"><table className="table align-middle">
              <thead><tr><th>#</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th><th>Cancel Reason</th></tr></thead>
              <tbody>{clientDetail.orders.map((o) => <tr key={o.id}>
                <td>{o.id}</td><td>{fmtDate(o.created_at)}</td><td>{itemsText(o)}</td><td><b>{money(amt(o))}</b></td>
                <td><span className="badge badge-status">{statusLabel(o.status)}</span></td>
                <td className="text-danger">{o.cancel_reason || '—'}</td></tr>)}
              {!clientDetail.orders.length && <tr><td colSpan="6" className="text-muted">No orders for this customer yet</td></tr>}</tbody></table></div></div>
        </>}

        {view === 'products' && <>
          <div className="cardx mb-3"><h4 className="fw-bold" style={{ color: '#5b0f1a' }}>{editId ? 'Edit Product' : '➕ Add New Product'}</h4>
            <form className="row g-2 align-items-start" onSubmit={saveProduct}>
              <div className="col-md-2 text-center">
                <img src={productImg({ ...product, image_url: product.image_url || (product.name ? `/images/products/${slugify(product.name)}.png` : '') })}
                  onError={imgFallback} alt="Product preview" className="prod-preview" />
                <div className="small text-muted">Photo preview</div></div>
              <div className="col-md-10"><div className="row g-2">
                <div className="col-md-4"><input required className="form-control" placeholder="Product name" value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} /></div>
                <div className="col-md-3"><input className="form-control" placeholder="Category" list="kr-categories" value={product.category || ''} onChange={(e) => setProduct({ ...product, category: e.target.value })} />
                  <datalist id="kr-categories">{['Atta & Flour', 'Rice', 'Dal & Pulses', 'Cooking Oil', 'Ghee', 'Dairy', 'Pashu Aahar', 'Water', 'Kitchen Essentials', 'Spices', 'Tea & Honey', 'Dry Fruits'].map((c) => <option key={c} value={c} />)}</datalist></div>
                <div className="col-md-2"><input className="form-control" placeholder="Pack size (1 kg / 1 Quintal (100 kg))" value={product.pack_size || ''} onChange={(e) => setProduct({ ...product, pack_size: e.target.value })} /></div>
                <div className="col-md-2"><input type="number" step="any" className="form-control" placeholder="Pack weight kg (100 = dealer)" value={product.pack_weight_kg ?? ''} onChange={(e) => setProduct({ ...product, pack_weight_kg: e.target.value })} /></div>
                <div className="col-md-3"><input className="form-control" placeholder="Image URL (auto from name)" value={product.image_url || ''} onChange={(e) => setProduct({ ...product, image_url: e.target.value })} /></div>
                <div className="col-md-2"><input required type="number" className="form-control" placeholder="Price ₹" value={product.price} onChange={(e) => setProduct({ ...product, price: e.target.value })} /></div>
                <div className="col-md-2"><input type="number" className="form-control" placeholder="MRP ₹" value={product.mrp || ''} onChange={(e) => setProduct({ ...product, mrp: e.target.value })} /></div>
                <div className="col-md-2"><select className="form-select" value={product.unit} onChange={(e) => setProduct({ ...product, unit: e.target.value })}>
                  {['pack', 'kg', 'L', 'pcs', 'box', 'bag', 'jar', 'bottle', 'tin', 'drum', 'dozen'].map((u) => <option key={u}>{u}</option>)}</select></div>
                <div className="col-md-2"><input type="number" className="form-control" placeholder="Stock" value={product.stock} onChange={(e) => setProduct({ ...product, stock: e.target.value })} /></div>
                <div className="col-md-4"><input className="form-control" placeholder="Description (optional)" value={product.description || ''} onChange={(e) => setProduct({ ...product, description: e.target.value })} /></div>
              </div></div>
              <div className="col-12 d-flex gap-2">
                <button className="btn btn-maroon">{editId ? 'Update Product' : 'Add Product'}</button>
                {editId && <button type="button" className="btn btn-outline-secondary" onClick={() => { setEditId(null); setProduct({ name: '', category: 'Dairy', pack_size: '', pack_weight_kg: '', price: '', mrp: '', unit: 'pack', stock: '', description: '', image_url: '' }); }}>Cancel</button>}
              </div>
            </form></div>
          <div className="cardx">
            <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
              <h5 className="fw-bold mb-0" style={{ color: '#5b0f1a' }}>Products ({shownProducts.length} of {s.products.length})</h5>
              <select className="form-select ms-auto" style={{ maxWidth: 240 }} value={prodCat} onChange={(e) => setProdCat(e.target.value)}>
                {productCategories.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
              </select>
              <select className="form-select" style={{ maxWidth: 320 }} value={prodSection} onChange={(e) => setProdSection(e.target.value)}>
                <option value="all">All Sections</option>
                {SECTIONS.map((sec) => <option key={sec.key} value={sec.key}>{sec.label}</option>)}
              </select>
            </div>
            <div className="table-responsive"><table className="table align-middle">
            <thead><tr><th>Photo</th><th>Product</th><th>Category</th><th>Section</th><th>Pack</th><th>Price</th><th>MRP</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>{shownProducts.map((p) => <tr key={p.id}>
              <td><img src={productImg(p)} onError={imgFallback} alt={p.name} className="thumb" /></td>
              <td><b>{p.name}</b></td><td>{p.category || '-'}</td>
              <td><span className={'badge section-badge section-' + sectionOf(p)}>{sectionLabel(p)}</span></td>
              <td>{p.pack_size || p.unit || '-'}</td>
              <td><b>{money(p.price)}</b></td><td>{p.mrp ? <s className="text-muted">{money(p.mrp)}</s> : '-'}</td><td>{p.stock ?? '-'}</td>
              <td><button className="btn btn-sm btn-outline-primary me-2" onClick={() => { setEditId(p.id); setProduct(p); }}>Edit</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => deleteProduct(p)}>Delete</button></td></tr>)}
            {!shownProducts.length && <tr><td colSpan="9" className="text-muted">No products match this filter</td></tr>}</tbody></table></div></div>
        </>}

        {view === 'production' && <div className="cardx">
          <h4 className="fw-bold" style={{ color: '#5b0f1a' }}>🏭 Production Summary — What to Prepare</h4>
          <p className="text-muted">Total quantity to prepare from today's orders.</p>
          <table className="table"><thead><tr><th>Product</th><th>Total Quantity to Prepare</th><th>Orders</th></tr></thead>
            <tbody>{s.production.map((p, i) => <tr key={i}>
              <td><img src={productImg(p)} onError={imgFallback} alt="" className="thumb me-2" /><b>{p.product_name || p.name}</b></td>
              <td className="fs-5 fw-bold">{p.total_quantity ?? p.quantity ?? p.qty} {p.unit || ''}</td>
              <td>{p.orders_count ?? p.order_count ?? '-'}</td></tr>)}
            {!s.production.length && <tr><td colSpan="3">No production data available</td></tr>}</tbody></table></div>}

        {view === 'tracking' && <div className="cardx">
          <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
            <h4 className="fw-bold mb-0" style={{ color: '#5b0f1a' }}>🗺️ Live Tracking</h4>
            <span className="badge text-bg-success">Updates every 5 seconds</span>
            <select className="form-select ms-auto" style={{ maxWidth: 320 }} value={trackSel} onChange={(e) => setTrackSel(e.target.value)}>
              <option value="all">All active orders ({tracking.length})</option>
              {tracking.map((o) => <option key={o.id} value={String(o.id)}>Order #{o.id} — {o.shop?.name}</option>)}
            </select>
          </div>
          <p className="text-muted small">🏭 Godown → 🚚 delivery truck → 🏪 shop, on the road route. Zoom in for village, school and shop names. {MAP_NOTE}</p>
          <MapView orders={shownTracking} godown={godown} height={500} />
          <div className="row g-2 mt-3">
            {shownTracking.map((o) => <div className="col-md-6" key={o.id}><div className="border rounded p-3">
              <b>Order #{o.id}</b> <span className="badge badge-status">{statusLabel(o.status)}</span>
              <div className="small mt-1">🏪 {o.shop?.name} • 🚚 {o.partner?.name} {o.partner?.vehicle_number ? `(${o.partner.vehicle_number})` : ''}
                {o.partner?.mobile && <> • <a href={`tel:${o.partner.mobile}`}>📞 {o.partner.mobile}</a></>}</div>
              <div className="small text-muted">
                {o.eta_minutes != null ? `ETA ${o.eta_minutes} min` : ''}{o.distance_km != null ? ` • ${o.distance_km} km away` : ''}
                {o.current_area ? ` • Current area: ${o.current_area}` : ''}</div>
            </div></div>)}
            {!shownTracking.length && <p className="text-muted">No active deliveries right now.</p>}
          </div>
        </div>}

        {view === 'chat' && <div className="cardx"><h4 className="fw-bold" style={{ color: '#5b0f1a' }}>💬 Customer Chat</h4>
          <div className="mb-3 d-flex flex-wrap gap-2">{s.clients.map((c) =>
            <button key={c.id} className="btn btn-sm btn-gold" onClick={() => openChat(c)}>{c.shop_name || c.name}</button>)}</div>
          {chatClient ? <>
            <div className="fw-bold mb-2">{chatClient.shop_name || chatClient.name}</div>
            <div className="chatbox">{messages.map((m) => <div key={m.id} className={'msg ' + ((m.sender_role === 'owner' || m.sender_type === 'owner') ? 'me' : 'them')}>{m.message || m.text}</div>)}
              {!messages.length && <div className="text-muted">No messages yet</div>}</div>
            <div className="input-group mt-2">
              <input className="form-control" placeholder="Write a message…" value={chatText} onChange={(e) => setChatText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendChat()} />
              <button className="btn btn-maroon" onClick={sendChat}>Send</button></div>
          </> : <p className="text-muted">Choose a customer above, or tap Chat on the Customers page.</p>}
        </div>}

        {view === 'settings' && <div className="cardx"><h4 className="fw-bold" style={{ color: '#5b0f1a' }}>⚙️ Settings</h4>
          <form onSubmit={saveSettings}>
            <div className="row g-3">
              <div className="col-md-6"><label className="form-label fw-bold">Company Name (shown on website & apps)</label>
                <input className="form-control" value={settings.company_name || ''} onChange={(e) => setSettings({ ...settings, company_name: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">Company Phone</label>
                <input className="form-control" value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">UPI ID</label>
                <input className="form-control" value={settings.upi_id || ''} onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })} /></div>
              <div className="col-12"><label className="form-label fw-bold">Company Address</label>
                <input className="form-control" value={settings.address || ''} onChange={(e) => setSettings({ ...settings, address: e.target.value })} /></div>
              <div className="col-md-6"><label className="form-label fw-bold">Godown Name</label>
                <input className="form-control" value={settings.godown_name || ''} onChange={(e) => setSettings({ ...settings, godown_name: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">Godown Latitude</label>
                <input type="number" step="any" className="form-control" value={settings.godown_latitude ?? ''} onChange={(e) => setSettings({ ...settings, godown_latitude: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">Godown Longitude</label>
                <input type="number" step="any" className="form-control" value={settings.godown_longitude ?? ''} onChange={(e) => setSettings({ ...settings, godown_longitude: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">Shop Minimum Order ₹</label>
                <input type="number" className="form-control" value={settings.shop_min_order_amount ?? settings.min_order_amount ?? 500} onChange={(e) => setSettings({ ...settings, shop_min_order_amount: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">Dealer Minimum Order ₹</label>
                <input type="number" className="form-control" value={settings.dealer_min_order_amount ?? 5000} onChange={(e) => setSettings({ ...settings, dealer_min_order_amount: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">Dealer Maximum Order ₹ (10 Crore)</label>
                <input type="number" className="form-control" value={settings.dealer_max_order_amount ?? 1000000000} onChange={(e) => setSettings({ ...settings, dealer_max_order_amount: e.target.value })} /></div>
              <div className="col-md-3"><label className="form-label fw-bold">UPI Offer Discount %</label>
                <input type="number" step="0.5" className="form-control" value={settings.upi_discount_percent ?? 2} onChange={(e) => setSettings({ ...settings, upi_discount_percent: e.target.value })} /></div>
              <div className="col-md-4"><label className="form-label fw-bold">Order History Auto-Delete (days)</label>
                <input type="number" className="form-control" value={settings.history_auto_delete_days ?? 30} onChange={(e) => setSettings({ ...settings, history_auto_delete_days: e.target.value })} /></div>
              <div className="col-md-4"><label className="form-label fw-bold">Server Settings (API Base)</label>
                <input className="form-control" value={server} onChange={(e) => setServerInput(e.target.value)} /></div>
            </div>
            <h6 className="fw-bold mt-4">Payment Methods</h6>
            {[['cash_enabled', 'payment_cash_enabled', '💵 Cash on Delivery'], ['upi_enabled', 'payment_upi_enabled', '📱 UPI Payment'], ['online_enabled', 'payment_online_enabled', '💳 Online Payment']]
              .map(([k, alt, label]) => {
                const on = !!(settings[k] ?? settings[alt]);
                return <div className="form-check form-switch fs-5 my-2" key={k}>
                  <input type="checkbox" className="form-check-input" checked={on}
                    onChange={(e) => setSettings({ ...settings, [k]: e.target.checked, [alt]: e.target.checked })} />
                  <label className="form-check-label">{label} — {on ? 'ON' : 'OFF'}</label></div>;
              })}
            <button className="btn btn-maroon mt-3 px-4 fw-bold">Save Settings</button>
            <div className="text-muted mt-3 small">{companyName} • {settings.address || COMPANY.place} • {COMPANY.owner} • {settings.phone || COMPANY.phone}<br />🗺️ {MAP_NOTE}</div>
          </form></div>}
      </main>
    </div>
    <footer className="text-center text-muted py-3">👑 {companyName} • {settings.address || COMPANY.place} • {settings.phone || COMPANY.phone} • UPI {settings.upi_id || COMPANY.upi}</footer>
  </div>;
}
