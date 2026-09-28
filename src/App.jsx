import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Rectangle, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import api from './api';
import Login from './Login';
import Register from './Register';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';
import VerifyEmail from './VerifyEmail';
import ReportIncident from './ReportIncident';
import MissingPersons from './MissingPersons';
import TrustedContacts from './TrustedContacts';
import RemoveContact from './RemoveContact';
import SosButton from './SosButton';
import Shell from './Shell';
import './App.css';

const DEFAULT_CENTER = [-22.9750, 30.4850];
// Approximate bounding box of Limpopo Province [south-west, north-east]
const LIMPOPO_BOUNDS = [[-25.9, 26.3], [-22.0, 32.1]];
// Limpopo outline colour. Same value as --green in index.css
// (Leaflet draws on a canvas/SVG, so it cannot read CSS variables directly).
const LIMPOPO_GREEN = '#0a7d4f';

function App() {
  const [incidents, setIncidents] = useState([]);
  const [user, setUser] = useState(null);
  // Which page to show when not logged in: 'login', 'register' or 'forgot'.
  // (The address /?forgot=1 opens the forgot-password page directly.)
  const [view, setView] = useState(
    () => new URLSearchParams(window.location.search).has('forgot') ? 'forgot' : 'login'
  );
  const [showReportForm, setShowReportForm] = useState(false);
  const [showMissingPersons, setShowMissingPersons] = useState(false);
  const [showContacts, setShowContacts] = useState(false);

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

  // The links in our emails open these pages (see EmailService in the backend).
  // They work whether or not the user is logged in.
  const path = window.location.pathname;
  if (path === '/verify-email') return <Shell scroll><VerifyEmail /></Shell>;
  if (path === '/reset-password') return <Shell scroll><ResetPassword /></Shell>;
  if (path === '/remove-contact') return <Shell scroll><RemoveContact /></Shell>;

  // Not logged in: show Login, Register or Forgot password. The Shell adds the footer and the
  // Emergency Help button, so both work before login.
  if (!user) {
    return (
      <Shell scroll>
        {view === 'register' && <Register switchToLogin={() => setView('login')} />}
        {view === 'forgot' && <ForgotPassword switchToLogin={() => setView('login')} />}
        {view === 'login' && (
          <Login
            onLogin={setUser}
            switchToRegister={() => setView('register')}
            switchToForgot={() => setView('forgot')}
          />
        )}
      </Shell>
    );
  }

  const isModerator = user.role === 'MODERATOR' || user.role === 'ADMIN';

  return (
    <Shell>
      <div className="map-page">
        <div className="topbar">
          <h2>SafeLink Limpopo</h2>
          <span className="who">Logged in as <strong>{user.username}</strong> ({user.role})</span>
          <button onClick={() => setShowReportForm(true)}>+ Report Incident</button>
          <button onClick={() => setShowMissingPersons(true)}>Missing Persons</button>
          <button onClick={() => setShowContacts(true)}>Trusted contacts</button>
          <button className="btn-light" onClick={handleLogout}>Logout</button>
        </div>

        {/* The big SOS button: emails the user's trusted contacts (see SosButton) */}
        <SosButton variant="floating" />

        <MapContainer
          center={DEFAULT_CENTER}
          zoom={11}
          minZoom={8}
          maxBounds={LIMPOPO_BOUNDS}
          maxBoundsViscosity={1.0}
          zoomControl={false}
          style={{ height: '100%', width: '100%' }}
        >
          {/* Zoom buttons at the bottom-right, so the top bar never covers them */}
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
        {showContacts && (
          <TrustedContacts onClose={() => setShowContacts(false)} />
        )}
      </div>
    </Shell>
  );
}

export default App;
