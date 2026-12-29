import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

// Live tracking map for one or all active orders: Leaflet + OpenStreetMap
// (maxZoom 19, villages/schools/shops labelled), OSRM road route green line
// (straight-line fallback), truck markers that move as polling updates
// coordinates, godown + shop pins with permanent name labels.
const pin = (emoji, bg) => L.divIcon({
  className: 'kr-pin',
  html: `<div style="background:${bg};border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4);border-radius:50% 50% 50% 0;transform:rotate(-45deg);width:34px;height:34px;display:grid;place-items:center"><span style="transform:rotate(45deg);font-size:17px">${emoji}</span></div>`,
  iconSize: [34, 34], iconAnchor: [17, 34],
});
const truckIcon = L.divIcon({
  className: 'kr-pin',
  html: '<div style="background:#14532d;border:3px solid #f3d27a;box-shadow:0 3px 10px rgba(0,0,0,.45);border-radius:50%;width:42px;height:42px;display:grid;place-items:center;font-size:22px">🚚</div>',
  iconSize: [42, 42], iconAnchor: [21, 21],
});
const ok = (p) => p && isFinite(+p.latitude) && isFinite(+p.longitude) && +p.latitude !== 0;
const labelOpts = (dy) => ({ permanent: true, direction: 'top', offset: [0, dy], className: 'kr-map-label' });

async function osrmRoute(from, to) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?overview=full&geometries=geojson`;
  const r = await fetch(url);
  const d = await r.json();
  const coords = d?.routes?.[0]?.geometry?.coordinates;
  if (!coords?.length) throw new Error('no route');
  return coords.map(([lng, lat]) => [lat, lng]);
}

// orders: [{id, godown:{name,latitude,longitude}, shop:{...}, partner:{...}, status}]
export default function MapView({ orders = [], godown: godownProp, height = 480 }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const trucksRef = useRef({});
  const staticKey = useRef('');

  useEffect(() => {
    if (!elRef.current || mapRef.current) return;
    const map = L.map(elRef.current, { maxZoom: 19, minZoom: 5, maxBounds: [[6.5, 68.0], [37.5, 97.5]], maxBoundsViscosity: 0.8 }).setView([28.406, 77.849], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: 'India detailed map © OpenStreetMap contributors',
    }).addTo(map);
    L.control.scale({ imperial: false }).addTo(map);
    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 200);
    return () => { map.remove(); mapRef.current = null; trucksRef.current = {}; staticKey.current = ''; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const godown = ok(godownProp) ? godownProp
      : ok(orders[0]?.godown) ? orders[0].godown
      : { name: 'Godown', latitude: 28.406, longitude: 77.849 };
    const key = [godown.latitude, godown.longitude, godown.name,
      ...orders.map((o) => `${o.id}:${o.shop?.latitude},${o.shop?.longitude},${o.shop?.name}`)].join('|');
    if (key !== staticKey.current) {
      staticKey.current = key;
      map.eachLayer((l) => { if (!(l instanceof L.TileLayer)) map.removeLayer(l); });
      trucksRef.current = {};
      L.marker([godown.latitude, godown.longitude], { icon: pin('🏭', '#5b0f1a') }).addTo(map)
        .bindTooltip(`🏭 ${godown.name || 'Godown'}`, labelOpts(-32)).bindPopup(`<b>${godown.name || 'Godown'}</b>`);
      const bounds = [[godown.latitude, godown.longitude]];
      orders.forEach((o) => {
        if (!ok(o.shop)) return;
        bounds.push([o.shop.latitude, o.shop.longitude]);
        L.marker([o.shop.latitude, o.shop.longitude], { icon: pin('🏪', '#c9a227') }).addTo(map)
          .bindTooltip(`🏪 ${o.shop.name || 'Shop'} (#${o.id})`, labelOpts(-32))
          .bindPopup(`<b>${o.shop.name || 'Shop'}</b><br/>Order #${o.id} • ${o.status || ''}`);
        const straight = [[godown.latitude, godown.longitude], [o.shop.latitude, o.shop.longitude]];
        const line = L.polyline(straight, { color: '#16a34a', weight: 5, opacity: 0.85 }).addTo(map);
        osrmRoute(godown, o.shop).then((pts) => line.setLatLngs(pts)).catch(() => {});
      });
      if (bounds.length > 1) map.fitBounds(L.latLngBounds(bounds).pad(0.2));
      else map.setView(bounds[0], 14);
    }
    // Truck markers move on every poll without redrawing pins/routes.
    orders.forEach((o) => {
      if (!ok(o.partner)) return;
      const pos = [o.partner.latitude, o.partner.longitude];
      if (!trucksRef.current[o.id]) {
        trucksRef.current[o.id] = L.marker(pos, { icon: truckIcon, zIndexOffset: 1000 }).addTo(map)
          .bindTooltip(`🚚 #${o.id} ${o.partner.name || ''}`, labelOpts(-22));
      } else trucksRef.current[o.id].setLatLng(pos);
    });
  }, [orders, godownProp]);

  return <div ref={elRef} style={{ height, width: '100%', zIndex: 0, borderRadius: 16 }} />;
}
