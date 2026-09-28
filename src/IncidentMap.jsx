import { MapContainer, TileLayer, Marker, Popup, Rectangle, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './leafletIcons';
import { Link } from 'react-router-dom';
import api from './api';
import { INCIDENT_STATUS_TEXT, INCIDENT_TYPE_TEXT } from './statusText';
import { DEFAULT_CENTER, LIMPOPO_BOUNDS, LIMPOPO_GREEN } from './geo';

// The Limpopo map with a marker for every incident that has a map position.
// Moderators see a Verify button on pending incidents (onChanged reloads the list afterwards).
function IncidentMap({ incidents, isModerator, onChanged }) {
  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={11}
      minZoom={8}
      maxBounds={LIMPOPO_BOUNDS}
      maxBoundsViscosity={1.0}
      scrollWheelZoom={false}   // the map sits inside a page that scrolls, so the mouse wheel must scroll the page
      zoomControl={false}
      style={{ height: '100%', width: '100%' }}
    >
      <ZoomControl position="bottomright" />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />
      <Rectangle bounds={LIMPOPO_BOUNDS} pathOptions={{ color: LIMPOPO_GREEN, weight: 2, fill: false }} />
      {incidents
        .filter(incident => incident.latitude && incident.longitude)
        .map(incident => (
          <Marker key={incident.id} position={[incident.latitude, incident.longitude]}>
            <Popup>
              <strong>{INCIDENT_TYPE_TEXT[incident.incidentType] || incident.incidentType}</strong><br />
              {incident.locationText && <>{incident.locationText}<br /></>}
              {incident.description}<br />
              <em>Status: {INCIDENT_STATUS_TEXT[incident.status] || incident.status}</em><br />
              <Link to={`/incidents/${incident.id}`}>Details and timeline</Link>
              {isModerator && incident.status === 'PENDING' && (
                <div>
                  <button
                    style={{ marginTop: 8 }}
                    onClick={() =>
                      api.patch(`/incidents/${incident.id}/status`, null, { params: { status: 'VERIFIED' } })
                        .then(onChanged)
                        .catch(err => alert(err.response?.data?.error || 'Could not verify incident'))
                    }
                  >
                    Verify
                  </button>
                </div>
              )}
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  );
}

export default IncidentMap;
