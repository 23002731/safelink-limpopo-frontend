import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from './api';
import Page from './Page';
import { INCIDENT_STATUS_TEXT, MISSING_STATUS_TEXT, INCIDENT_TYPE_TEXT, showDate } from './statusText';

// "My reports": the incidents and missing person cases the logged-in user reported, with their current status.
// The backend only returns the caller's own reports (GET /incidents/mine and /missing-persons/mine).
function MyReports() {
  const [reports, setReports] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const location = useLocation();

  const load = useCallback(() => {
    Promise.all([api.get('/incidents/mine'), api.get('/missing-persons/mine')])
      .then(([incidents, cases]) => {
        setLoadError('');
        // Give both kinds the same shape, then show the newest first
        const all = [
          ...incidents.data.map(i => ({
            key: `incident-${i.id}`, link: `/incidents/${i.id}`,
            title: `Incident: ${INCIDENT_TYPE_TEXT[i.incidentType] || i.incidentType}`,
            place: i.locationText, date: i.dateTimeReported,
            status: i.status, statusText: INCIDENT_STATUS_TEXT[i.status] || i.status,
          })),
          ...cases.data.map(c => ({
            key: `missing-${c.id}`, link: `/missing-persons/${c.id}`,
            title: `Missing person: ${c.fullName}`,
            place: c.lastSeenPlace, date: c.dateReported,
            status: c.status, statusText: MISSING_STATUS_TEXT[c.status] || c.status,
          })),
        ];
        all.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setReports(all);
      })
      .catch(() => setLoadError('Could not load your reports. Is the backend running?'))
      .finally(() => setLoaded(true));
  }, []);

  // Reload every time the page is opened
  useEffect(() => { load(); }, [load, location.key]);

  return (
    <Page title="My reports" lead="The reports you sent, and where they are now. Only you can see this list.">
      <button type="button" className="btn-light btn-block" onClick={load}>Refresh</button>

      {loadError && <p className="error" role="alert" style={{ marginTop: 16 }}>{loadError}</p>}
      {loaded && !loadError && reports.length === 0 && (
        <p style={{ marginTop: 16 }}>You have not sent any reports yet. Reports you send from now on appear here.</p>
      )}

      <ul className="case-list" style={{ marginTop: 16 }}>
        {reports.map(r => (
          <li key={r.key} className="case-card">
            <h2>{r.title}</h2>
            <span className={`badge badge-${r.status.toLowerCase()}`}>{r.statusText}</span>
            <p style={{ marginTop: 10 }}>
              {r.place || 'Place not given'}<br />
              <small>Reported {showDate(r.date)}</small>
            </p>
            <Link className="btn btn-light btn-block" to={r.link}>View details and timeline</Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export default MyReports;
