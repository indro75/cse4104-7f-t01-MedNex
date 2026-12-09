import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, PhoneCall, ExternalLink } from 'lucide-react';

/**
 * Interactive Khulna Regional Healthcare Leaflet Map (FR-15, FR-28)
 * Renders verified doctor chambers and 24/7 hospital ERs on OpenStreetMap.
 */
export default function KhulnaMap({
  markers = [],
  height = '420px',
  onSelectMarker = null,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [22.825, 89.548],
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | MedNex Khulna',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const bounds = [];

    markers.forEach((item) => {
      const lat = Number(item.latitude);
      const lng = Number(item.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return;

      bounds.push([lat, lng]);

      const isEmergency = item.pinType === 'hospital';
      const color = isEmergency ? '#dc2626' : '#0284c7';
      const label = isEmergency ? 'H' : 'Dr';

      const icon = L.divIcon({
        className: 'mednex-custom-pin',
        html: `<div style="background:${color};color:#fff;width:30px;height:30px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.3);">${label}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -14],
      });

      const marker = L.marker([lat, lng], { icon }).addTo(group);

      const safeTitle = escapeHtml(item.title);
      const safeSub = escapeHtml(item.subtitle || '');
      const safeArea = escapeHtml(item.area || 'Khulna');
      const safePhone = escapeHtml(item.phone || '');

      const popupHtml = `
        <div style="font-family:Inter,sans-serif;min-width:190px;line-height:1.4;">
          <div style="font-weight:800;font-size:13px;color:#0f172a;margin-bottom:2px;">${safeTitle}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:4px;">${safeSub}</div>
          <div style="font-size:11px;color:#0284c7;font-weight:600;">Area: ${safeArea}, Khulna</div>
          ${safePhone ? `<div style="font-size:11px;margin-top:4px;"><a href="tel:${safePhone}" style="color:#dc2626;font-weight:700;text-decoration:none;">Call: ${safePhone}</a></div>` : ''}
        </div>
      `;

      marker.bindPopup(popupHtml);
      if (onSelectMarker) {
        marker.on('click', () => onSelectMarker(item));
      }
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, [markers, onSelectMarker]);

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
        <div ref={mapContainerRef} style={{ height, width: '100%' }} className="z-10" />
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs text-[11px] font-semibold text-slate-700 flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
            <span>Doctor Chamber</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
            <span>Hospital ER</span>
          </span>
        </div>
      </div>

      {/* Accessible Geolocation Coordinate Chips (useful even when tiles are offline) */}
      {markers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {markers.slice(0, 6).map((m) => (
            <div
              key={m.id}
              onClick={() => onSelectMarker && onSelectMarker(m)}
              className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                  <MapPin
                    className={`w-3.5 h-3.5 shrink-0 ${
                      m.pinType === 'hospital' ? 'text-red-600' : 'text-sky-600'
                    }`}
                  />
                  <span className="truncate">{m.title}</span>
                </div>
                <p className="text-[11px] text-slate-500 truncate pl-5">
                  {m.area} ({Number(m.latitude).toFixed(3)}, {Number(m.longitude).toFixed(3)})
                </p>
              </div>
              <a
                href={`https://www.openstreetmap.org/?mlat=${m.latitude}&mlon=${m.longitude}#map=16/${m.latitude}/${m.longitude}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-600 hover:text-sky-700 shrink-0"
                title="Open in OpenStreetMap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
