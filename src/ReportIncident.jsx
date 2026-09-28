import { useState } from 'react';
import api from './api';

function ReportIncident({ onCreated, onClose }) {
  const [form, setForm] = useState({
    incidentType: 'CRIME',
    description: '',
    latitude: '',
    longitude: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/incidents', {
        incidentType: form.incidentType,
        description: form.description,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
      });
      onCreated();
      onClose();
    } catch (err) {
  const status = err.response?.status;
  if (status === 400) setError('Check the description (10-2000 characters) and the coordinates.');
  else if (status === 401 || status === 403) setError('Session expired. Please log out and log in again.');
  else setError('Could not reach the server. Is the backend running?');
}
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
    }}>
      <div style={{ background: 'white', padding: 20, borderRadius: 8, width: 400 }}>
        <h2>Report an Incident</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <select value={form.incidentType} onChange={e => setForm({ ...form, incidentType: e.target.value })}
            style={{ display: 'block', width: '100%', marginBottom: 10, padding: 8 }}>
            <option value="CRIME">Crime</option>
            <option value="MISSING_PERSON">Missing Person</option>
            <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
            <option value="ACCIDENT">Accident</option>
            <option value="EMERGENCY">Emergency</option>
            <option value="OTHER">Other</option>
          </select>
          <textarea placeholder="Description (min 10 characters)" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            style={{ display: 'block', width: '100%', marginBottom: 10, padding: 8, minHeight: 80 }} />
          <input placeholder="Latitude (e.g. -22.9750)" value={form.latitude}
            onChange={e => setForm({ ...form, latitude: e.target.value })}
            style={{ display: 'block', width: '100%', marginBottom: 10, padding: 8 }} />
          <input placeholder="Longitude (e.g. 30.4850)" value={form.longitude}
            onChange={e => setForm({ ...form, longitude: e.target.value })}
            style={{ display: 'block', width: '100%', marginBottom: 10, padding: 8 }} />
          <button type="submit" style={{ width: '100%', padding: 10, marginBottom: 10 }}>Submit Report</button>
          <button type="button" onClick={onClose} style={{ width: '100%', padding: 10 }}>Cancel</button>
        </form>
      </div>
    </div>
  );
}

export default ReportIncident;