import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import api from './api';
import './App.css';

// Default center: Thohoyandou, Vhembe District
const DEFAULT_CENTER = [-22.9750, 30.4850];

function App() {
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    api.get('/incidents')
      .then(response => setIncidents(response.data))
      .catch(error => console.error('Error fetching incidents:', error));
  }, []);

  return (
    <div style={{ height: '100vh', width: '100%' }}>
      <h1 style={{ position: 'absolute', zIndex: 1000, background: 'white', padding: '10px', margin: '10px', borderRadius: '5px' }}>
        SafeLink Limpopo
      </h1>
      <MapContainer center={DEFAULT_CENTER} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        {incidents
          .filter(incident => incident.latitude && incident.longitude)
          .map(incident => (
            <Marker key={incident.id} position={[incident.latitude, incident.longitude]}>
              <Popup>
                <strong>{incident.incidentType}</strong><br />
                {incident.description}<br />
                <em>Status: {incident.status}</em>
              </Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
}

export default App;