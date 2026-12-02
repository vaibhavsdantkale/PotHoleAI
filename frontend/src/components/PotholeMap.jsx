import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { ACTIVE_CITY, SEVERITY_CONFIG, STATUS_CONFIG } from '../utils/constants';

function createSeverityIcon(severity, isNew = false) {
  const color = SEVERITY_CONFIG[severity]?.color || '#f97316';
  return L.divIcon({
    className: 'custom-pothole-marker',
    html: `
      <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        ${
          isNew
            ? `<span class="marker-pulse" style="position:absolute;width:28px;height:28px;border-radius:9999px;background:${color};opacity:0.45;"></span>`
            : ''
        }
        <span class="marker-dot" style="position:relative;width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(15,35,66,0.35);"></span>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

const selectionIcon = L.divIcon({
  className: 'custom-selection-marker',
  html: `
    <div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
      <span class="marker-pulse" style="position:absolute;width:30px;height:30px;border-radius:9999px;background:#f97316;opacity:0.4;"></span>
      <span class="marker-dot" style="position:relative;width:18px;height:18px;border-radius:9999px;background:#0f2342;border:3px solid #f97316;box-shadow:0 3px 10px rgba(0,0,0,0.35);"></span>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function MapClickHandler({ selectable, onSelectLocation }) {
  useMapEvents({
    click(e) {
      if (selectable && onSelectLocation) {
        onSelectLocation({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        });
      }
    },
  });
  return null;
}

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] != null && center[1] != null) {
      map.flyTo(center, Math.max(map.getZoom(), 14), { duration: 0.6 });
    }
  }, [center, map]);
  return null;
}

export function PotholeMap({
  reports = [],
  center = ACTIVE_CITY.center,
  zoom = ACTIVE_CITY.zoom,
  height = '440px',
  selectable = false,
  selectedPosition = null,
  onSelectLocation = null,
  detailBasePath = '/complaints',
}) {
  const mapCenter =
    selectedPosition?.lat != null && selectedPosition?.lng != null
      ? [selectedPosition.lat, selectedPosition.lng]
      : center;

  return (
    <div
      className="rounded-2xl overflow-hidden border border-slate-200 shadow-civic bg-slate-100"
      style={{ height }}
    >
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler
          selectable={selectable}
          onSelectLocation={onSelectLocation}
        />

        {selectedPosition?.lat != null && selectedPosition?.lng != null && (
          <>
            <RecenterMap center={[selectedPosition.lat, selectedPosition.lng]} />
            <Marker
              position={[selectedPosition.lat, selectedPosition.lng]}
              icon={selectionIcon}
            >
              <Popup>
                <div className="p-3 text-xs">
                  <p className="font-bold text-[#0f2342]">Selected Pothole Location</p>
                  <p className="text-slate-500 mt-1">
                    {selectedPosition.lat}, {selectedPosition.lng}
                  </p>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {reports.map((report) => {
          if (report.latitude == null || report.longitude == null) return null;
          const isRecent =
            report.createdAt &&
            Date.now() - new Date(report.createdAt).getTime() < 48 * 3600 * 1000;
          const sev = SEVERITY_CONFIG[report.severity] || SEVERITY_CONFIG.MEDIUM;
          const stat = STATUS_CONFIG[report.status] || STATUS_CONFIG.PENDING;

          return (
            <Marker
              key={report.id || report.complaintId}
              position={[report.latitude, report.longitude]}
              icon={createSeverityIcon(report.severity, isRecent)}
            >
              <Popup>
                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0f2342]">
                      {report.complaintId}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${sev.bg} ${sev.text}`}
                    >
                      {sev.label}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    {report.roadName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {report.area}, {report.city || 'Kalaburagi'}
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${stat.bg} ${stat.text}`}
                    >
                      {stat.label}
                    </span>
                    {detailBasePath && (
                      <Link
                        to={`${detailBasePath}/${report.complaintId}`}
                        className="text-xs font-semibold text-[#f97316] hover:underline"
                      >
                        View Details &rarr;
                      </Link>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
