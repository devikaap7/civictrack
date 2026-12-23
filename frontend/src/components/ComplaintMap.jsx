import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents, Marker } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';

// Fix default marker icon in Vite/React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function getStatusColor(status) {
  if (status === 'Resolved') return '#10B981'; // Emerald
  if (status === 'In Progress' || status === 'Assigned') return '#4A6FA5'; // Muted Blue
  if (status === 'Rejected') return '#F43F5E'; // Rose
  return '#F59E0B'; // Amber for Pending / Submitted / Under Review
}

function LocationPicker({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function ComplaintMap({
  complaints = [],
  center = [28.6139, 77.209],
  zoom = 12,
  height = '420px',
  pickerMode = false,
  selectedPosition = null,
  onLocationSelect,
}) {
  return (
    <div className="rounded-2xl overflow-hidden border border-lavender-200 shadow-card" style={{ height }}>
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {pickerMode && onLocationSelect && <LocationPicker onSelect={onLocationSelect} />}

        {pickerMode && selectedPosition && (
          <Marker position={[selectedPosition.lat, selectedPosition.lng]}>
            <Popup>Selected Issue Location</Popup>
          </Marker>
        )}

        {!pickerMode &&
          complaints.map((c) => {
            if (!c.latitude || !c.longitude) return null;
            const color = getStatusColor(c.status);
            return (
              <CircleMarker
                key={c.id}
                center={[c.latitude, c.longitude]}
                radius={9}
                pathOptions={{
                  color: '#ffffff',
                  weight: 2,
                  fillColor: color,
                  fillOpacity: 0.9,
                }}
              >
                <Popup>
                  <div className="min-w-[180px] space-y-1.5">
                    <div className="text-xs font-semibold text-lavender-700">{c.complaint_code}</div>
                    <div className="font-semibold text-sm text-civic-text">{c.title}</div>
                    <div className="text-xs text-civic-subtext">{c.category}</div>
                    <div className="text-xs text-civic-subtext">{c.address}</div>
                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-800">
                        {c.status}
                      </span>
                      <Link
                        to={`/complaints/${c.id}`}
                        className="text-xs font-semibold text-lavender-700 hover:underline"
                      >
                        Track &rarr;
                      </Link>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
      </MapContainer>
    </div>
  );
}
