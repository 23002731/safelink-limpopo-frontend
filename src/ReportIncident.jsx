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
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="report-title">
        <h2 id="report-title">Report an incident</h2>
        <p>In immediate danger? Call 10111 or 112 first.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="incident-type">What happened?</label>
            <select id="incident-type" value={form.incidentType}
              onChange={e => setForm({ ...form, incidentType: e.target.value })}>
              <option value="CRIME">Crime</option>
              <option value="MISSING_PERSON">Missing Person</option>
              <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
              <option value="ACCIDENT">Accident</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="incident-description">Description</label>
            <span className="hint">At least 10 characters</span>
            <textarea id="incident-description" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="incident-lat">Latitude</label>
            <span className="hint">For example -22.9750</span>
            <input id="incident-lat" inputMode="decimal" value={form.latitude}
              onChange={e => setForm({ ...form, latitude: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="incident-lng">Longitude</label>
            <span className="hint">For example 30.4850</span>
            <input id="incident-lng" inputMode="decimal" value={form.longitude}
              onChange={e => setForm({ ...form, longitude: e.target.value })} />
          </div>
          <button type="submit" className="btn-block" style={{ marginBottom: 10 }}>Submit report</button>
          <button type="button" className="btn-light btn-block" onClick={onClose}>Cancel</button>
        </form>
      </div>
    </div>
  );
}

export default ReportIncident;
