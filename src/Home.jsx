import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from './api';
import Page from './Page';
import Icon from './Icon';
import SosButton from './SosButton';
import IncidentMap from './IncidentMap';
import { telLink } from './emergencyNumbers';
import { INCIDENT_STATUS_TEXT, INCIDENT_TYPE_TEXT, canModerate, justSaved, showDate } from './statusText';

// One big card that links to a page.
function ActionCard({ to, icon, title, hint }) {
  return (
    <Link className="action-card" to={to}>
      <Icon name={icon} />
      <span className="action-title">{title}</span>
      <span className="action-hint">{hint}</span>
    </Link>
  );
}

// How many incidents the list under the map shows
const LIST_SIZE = 10;

// The home page (logged in): action cards on top, the Limpopo map and the newest incidents below.
// Every card leads to something that exists in the app.
function Home({ user }) {
  const [incidents, setIncidents] = useState([]);
  const [requests, setRequests] = useState([]);   // requests waiting for a moderator (moderators only)
  const [loadError, setLoadError] = useState('');
  const location = useLocation();
  const isModerator = canModerate(user);

  // The report page hands us the incident it just saved ({newIncident, at}). We show "Report saved"
  // and put it first for a few seconds, so a page refresh later does not show it again.
  const [saved] = useState(() => justSaved(location, 'newIncident'));

  // Loads the incidents (and, for moderators, the waiting requests). Used when the page opens and by the Refresh button.
  const load = useCallback(() => {
    api.get('/incidents')
      .then(response => { setIncidents(response.data); setLoadError(''); })
      .catch(() => setLoadError('Could not load the incidents. Is the backend running?'));
    if (isModerator) {
      api.get('/requests').then(response => setRequests(response.data)).catch(() => setRequests([]));
    }
  }, [isModerator]);

  // location.key is new on every visit, so the page loads fresh data every time it is opened
  useEffect(() => { load(); }, [load, location.key]);

  // The incident that was just saved is always shown first (even if the list did not include it yet).
  // Everything else: newest first.
  const all = saved && !incidents.some(i => i.id === saved.id) ? [saved, ...incidents] : incidents;
  const first = (i) => (saved && i.id === saved.id ? 1 : 0);
  const sorted = [...all].sort((a, b) => first(b) - first(a) || (b.dateTimeReported || '').localeCompare(a.dateTimeReported || ''));

  return (
    <Page wide title={`Hello, ${user.username}`} lead="What do you need today?">
      {saved && <p className="success" role="status">Report saved. It is at the top of the list below and on the map.</p>}

      <ul className="cards-grid">
        <li className="action-wide"><SosButton variant="card" /></li>
        <li><ActionCard to="/safety-hub" icon="phone" title="Emergency help" hint="Call buttons and helplines" /></li>
        <li><ActionCard to="/report" icon="report" title="Report an incident" hint="Tell the community what happened" /></li>
        <li><ActionCard to="/missing-persons" icon="search" title="Missing persons" hint="Search or report a case" /></li>
        <li><ActionCard to="/contacts" icon="users" title="Trusted contacts" hint="Who we tell when you press SOS" /></li>
        <li><ActionCard to="/my-reports" icon="list" title="My reports" hint="See where your reports are" /></li>
        <li><ActionCard to="/statistics" icon="chart" title="Statistics" hint="What the community reported" /></li>
        {/* These cards are only shown to the people who may use them (the server checks it too) */}
        {isModerator && <li><ActionCard to="/moderator" icon="alert" title="Moderator dashboard" hint="Review new reports" /></li>}
        {user.role === 'ADMIN' && <li><ActionCard to="/admin/users" icon="users" title="Users and roles" hint="Roles and accounts" /></li>}
        {user.role === 'ADMIN' && <li><ActionCard to="/admin/audit" icon="list" title="Audit log" hint="Who did what, and when" /></li>}
      </ul>

      <p className="danger-line">
        In danger now? Call <a href={telLink('10111')}>10111</a> or <a href={telLink('112')}>112</a>
      </p>

      {/* Moderators: cases where someone says the outcome has happened. A moderator must confirm. */}
      {isModerator && requests.length > 0 && (
        <section className="panel" style={{ marginTop: 0, marginBottom: 20 }} aria-labelledby="requests-title">
          <h2 id="requests-title">Waiting for a moderator ({requests.length})</h2>
          <ul className="request-list">
            {requests.map(r => (
              <li key={r.id}>
                <Link to={r.caseType === 'INCIDENT' ? `/incidents/${r.caseId}` : `/missing-persons/${r.caseId}`}>{r.title}</Link>
                <small>Asked {showDate(r.requestedAt)}</small>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="map-card" aria-labelledby="map-title">
        <h2 id="map-title">Incidents near you</h2>
        <div className="map-box">
          <IncidentMap incidents={sorted} isModerator={isModerator} onChanged={load} />
        </div>
      </section>

      <section className="panel" aria-labelledby="list-title">
        <h2 id="list-title">Newest incidents</h2>
        <button type="button" className="btn-light btn-block" onClick={load}>Refresh</button>

        {loadError && <p className="error" role="alert" style={{ marginTop: 16 }}>{loadError}</p>}
        {!loadError && sorted.length === 0 && <p style={{ marginTop: 16 }}>No incidents have been reported.</p>}

        <ul className="case-list" style={{ marginTop: 16 }}>
          {sorted.slice(0, LIST_SIZE).map(i => (
            <li key={i.id} className="case-card">
              <h3>{INCIDENT_TYPE_TEXT[i.incidentType] || i.incidentType}</h3>
              <span className={`badge badge-${i.status.toLowerCase()}`}>{INCIDENT_STATUS_TEXT[i.status] || i.status}</span>
              <p style={{ marginTop: 10 }}>
                {i.locationText || 'Place not given'}<br />
                <small>{showDate(i.dateTimeReported)}</small>
              </p>
              <Link className="btn btn-light btn-block" to={`/incidents/${i.id}`}>View details and timeline</Link>
            </li>
          ))}
        </ul>
        {sorted.length > LIST_SIZE && <p>Showing the {LIST_SIZE} newest of {sorted.length}.</p>}
      </section>
    </Page>
  );
}

export default Home;
