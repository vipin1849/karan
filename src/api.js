// Owner dashboard API + shared helpers (English only)
export const getServer = () => localStorage.getItem('kr_server') || 'https://karan-backend-api.onrender.com';
export const setServer = (v) => localStorage.setItem('kr_server', v.replace(/\/$/, ''));
export async function api(path, opts = {}) {
  const token = localStorage.getItem('kr_token');
  const res = await fetch(getServer() + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || `API ${res.status}`);
  return data;
}
export const arr = (d, ...keys) => {
  if (Array.isArray(d)) return d;
  for (const k of keys) { if (Array.isArray(d?.[k])) return d[k]; if (Array.isArray(d?.data?.[k])) return d.data[k]; }
  if (Array.isArray(d?.data)) return d.data;
  return [];
};
export const obj = (d) => (d?.data && typeof d.data === 'object' && !Array.isArray(d.data) ? d.data : (d || {}));
export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const fmtDate = (v) => (v ? new Date(v).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');

export const slugify = (name = '') =>
  String(name).toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// Photos are bundled in public/images/products/<slug>.png; API image_url is
// '/images/products/<slug>.png' — always display that LOCAL path.
export function productImg(p) {
  if (!p) return '/images/products/paneer.png';
  const url = p.image_url || p.image || '';
  if (url) {
    const m = String(url).match(/\/images\/products\/[^/?#]+/);
    if (m) return m[0];
    if (/^https?:\/\//.test(url)) return url;
    if (url.startsWith('/')) return url;
    return '/images/products/' + url.replace(/^\.?\//, '');
  }
  return `/images/products/${slugify(p.slug || p.name || 'paneer')}.png`;
}
export const imgFallback = (e) => { if (!e.currentTarget.src.endsWith('/images/products/paneer.png')) e.currentTarget.src = '/images/products/paneer.png'; };

export const COMPANY = { name: 'Karan Royal Foods', place: 'Village Utrawali, Aurangabad Road, District Bulandshahr, PIN 245409', owner: 'Vipin Kumar', phone: '8057905851', upi: '8057905851@ptyes' };
export const DEFAULT_SETTINGS = {
  company_name: COMPANY.name, phone: COMPANY.phone, upi_id: COMPANY.upi, address: COMPANY.place,
  godown_name: 'Karan Royal Godown, Utrawali', godown_latitude: 28.406, godown_longitude: 77.849,
  cash_enabled: true, upi_enabled: true, online_enabled: true,
  payment_cash_enabled: true, payment_upi_enabled: true, payment_online_enabled: true,
  min_order_amount: 500, history_auto_delete_days: 30,
};
export const STATUS_LABEL = {
  placed: 'Order Placed', pending: 'Order Placed', confirmed: 'Order Confirmed', accepted: 'Order Confirmed',
  processed: 'Processed', preparing: 'Processed', packed: 'Packed', picked_up: 'Picked Up', shipped: 'Shipped',
  dispatched: 'Shipped', out_for_delivery: 'Out for Delivery', on_the_way: 'Out for Delivery', reached: 'Reached',
  delivered: 'Delivered', cancelled: 'Cancelled', canceled: 'Cancelled',
};
export const statusLabel = (s) => STATUS_LABEL[String(s || 'placed').toLowerCase()] || String(s || '').replace(/_/g, ' ');
export const MAP_NOTE = 'Detailed map: OpenStreetMap (free) — villages, schools and shops are labelled. Google 3D map needs a Google Maps API key.';

// Product sections, computed from pack_weight_kg (API also sends `section`):
// <5 kg small, 5-50 kg high quantity, >=100 kg dealer bulk (quintal / ton).
export const SECTIONS = [
  { key: 'small', label: 'Small Products' },
  { key: 'high', label: 'High Quantity (5 kg - 50 kg)' },
  { key: 'dealer', label: 'Dealer Bulk (100 kg - 10,000 kg | Quintal / Ton)' },
];
export const parsePackWeight = (packSize = '') => {
  const m = String(packSize).match(/(\d+(?:\.\d+)?)\s*(kg|l|g|ml)\b/i);
  if (!m) return 0;
  const n = Number(m[1]);
  return /^(g|ml)$/i.test(m[2]) ? n / 1000 : n;
};
export const sectionOf = (p) => {
  if (p?.section && SECTIONS.some((x) => x.key === p.section)) return p.section;
  const w = Number(p?.pack_weight_kg ?? p?.packWeightKg) || parsePackWeight(p?.pack_size);
  return w >= 100 ? 'dealer' : w >= 5 ? 'high' : 'small';
};
export const sectionLabel = (p) => SECTIONS.find((x) => x.key === sectionOf(p))?.label || 'Small Products';
