import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Rectangle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import api from './api';
import Login from './Login';
import Register from './Register';
import ReportIncident from './ReportIncident';
import MissingPersons from './MissingPersons';
import './App.css';

const DEFAULT_CENTER = [-22.9750, 30.4850];
// Approximate bounding box of Limpopo Province [south-west, north-east]
const LIMPOPO_BOUNDS = [[-25.9, 26.3], [-22.0, 32.1]];

function App() {
  const [incidents, setIncidents] = useState([]);
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [showMissingPersons, setShowMissingPersons] = useState(false);

  const fetchIncidents = () => {
    api.get('/incidents')
      .then(response => setIncidents(response.data))
      .catch(error => console.error('Error fetching incidents:', error));
  };

  useEffect(() => {
    fetchIncidents();
    const storedUsername = localStorage.getItem('username');
    const storedRole = localStorage.getItem('role');
    if (storedUsername) {
      setUser({ username: storedUsername, role: storedRole });
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  if (!user) {
    return showRegister
      ? <Register onRegister={setUser} switchToLogin={() => setShowRegister(false)} />
      : <Login onLogin={setUser} switchToRegister={() => setShowRegister(true)} />;
  }

  const isModerator = user.role === 'MODERATOR' || user.role === 'ADMIN';

  return (
    <div style={{ height: '100vh', width: '100%' }}>
      <div style={{
        position: 'absolute', zIndex: 1000, background: 'white', padding: '10px 15px',
        margin: '10px', borderRadius: '5px', display: 'flex', alignItems: 'center', gap: 15
      }}>
        <h2 style={{ margin: 0 }}>SafeLink Limpopo</h2>
        <span>Logged in as <strong>{user.username}</strong> ({user.role})</span>
        <button onClick={() => setShowReportForm(true)}>+ Report Incident</button>
        <button onClick={() => setShowMissingPersons(true)}>Missing Persons</button>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <MapContainer
        center={DEFAULT_CENTER}
        zoom={11}
        minZoom={8}
        maxBounds={LIMPOPO_BOUNDS}
        maxBoundsViscosity={1.0}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        <Rectangle bounds={LIMPOPO_BOUNDS} pathOptions={{ color: '#0a7d4f', weight: 2, fill: false }} />
        {incidents
          .filter(incident => incident.latitude && incident.longitude)
          .map(incident => (
            <Marker key={incident.id} position={[incident.latitude, incident.longitude]}>
              <Popup>
                <strong>{incident.incidentType}</strong><br />
                {incident.description}<br />
                <em>Status: {incident.status}</em>
                {isModerator && incident.status === 'PENDING' && (
                  <div>
                    <button
                      style={{ marginTop: 8 }}
                      onClick={() =>
                        api.patch(`/incidents/${incident.id}/status`, null, { params: { status: 'VERIFIED' } })
                          .then(fetchIncidents)
                          .catch(() => alert('Could not verify incident'))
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

      {showReportForm && (
        <ReportIncident onCreated={fetchIncidents} onClose={() => setShowReportForm(false)} />
      )}
      {showMissingPersons && (
        <MissingPersons onClose={() => setShowMissingPersons(false)} />
      )}
    </div>
  );
}

export default App;