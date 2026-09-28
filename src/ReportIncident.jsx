import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import Page from './Page';
import Field from './Field';
import LocationPicker from './LocationPicker';
import { readApiError } from './apiErrors';

// The "Report an incident" page. Only the place in words is required; the map pin is optional.
function ReportIncident() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ incidentType: 'CRIME', description: '', locationText: '' });
  const [pin, setPin] = useState(null);                       // {latitude, longitude} or null
  const [problem, setProblem] = useState({ message: '', fields: {} });

  const edit = (name, value) => {
    setForm({ ...form, [name]: value });
    setProblem({ ...problem, fields: { ...problem.fields, [name]: '' } });   // the user is fixing this field
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProblem({ message: '', fields: {} });
    try {
      const res = await api.post('/incidents', {
        ...form,
        latitude: pin ? pin.latitude : null,
        longitude: pin ? pin.longitude : null,
      });
      // Go Home and hand it the saved incident: Home reloads, shows "Report saved" and puts it first
      navigate('/', { state: { newIncident: res.data, at: Date.now() } });
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        setProblem({ message: 'Your login has expired. Please log out and log in again.', fields: {} });
      } else {
        setProblem(readApiError(err));
      }
    }
  };

  return (
    <Page title="Report an incident" lead="Tell the community what happened and where.">
      <p className="hint-box">In immediate danger? Call <a href="tel:10111">10111</a> or <a href="tel:112">112</a> first.</p>

      <form onSubmit={handleSubmit} noValidate>
        {problem.message && <p className="error" role="alert">{problem.message}</p>}

        <div className="field">
          <label htmlFor="incident-type">What happened?</label>
          <select id="incident-type" value={form.incidentType}
            onChange={e => edit('incidentType', e.target.value)}>
            <option value="CRIME">Crime</option>
            <option value="MISSING_PERSON">Missing Person</option>
            <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
            <option value="ACCIDENT">Accident</option>
            <option value="EMERGENCY">Emergency</option>
            <option value="OTHER">Other</option>
          </select>
          {problem.fields.incidentType && <p className="field-error" role="alert">{problem.fields.incidentType}</p>}
        </div>

        <Field id="incident-description" as="textarea" label="Description" hint="At least 10 characters"
          value={form.description} error={problem.fields.description}
          onChange={e => edit('description', e.target.value)} />

        <Field id="incident-place" label="Village, area or landmark"
          hint="For example: near the taxi rank in Seshego" maxLength={200}
          value={form.locationText} error={problem.fields.locationText}
          onChange={e => edit('locationText', e.target.value)} />

        <LocationPicker value={pin} onChange={setPin} placeText={form.locationText} />
        {(problem.fields.latitude || problem.fields.longitude) && (
          <p className="field-error" role="alert">{problem.fields.latitude || problem.fields.longitude}</p>
        )}

        <button type="submit" className="btn-block" style={{ marginBottom: 10 }}>Send report</button>
        <button type="button" className="btn-light btn-block" onClick={() => navigate('/')}>Cancel</button>
      </form>
    </Page>
  );
}

export default ReportIncident;
