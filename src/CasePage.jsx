import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from './api';
import Page from './Page';
import StatusTimeline from './StatusTimeline';
import OutcomePanel from './OutcomePanel';
import {
  INCIDENT_STATUS_TEXT, MISSING_STATUS_TEXT, INCIDENT_TYPE_TEXT, canModerate, showDate,
} from './statusText';

// One page for a single case. kind="incident" is /incidents/:id, kind="missing" is /missing-persons/:id.
// It shows the details, the timeline of status changes and the outcome buttons.
const KINDS = {
  incident: { path: 'incidents', statusText: INCIDENT_STATUS_TEXT, caseType: 'INCIDENT', back: '/', backText: 'Back to Home' },
  missing: { path: 'missing-persons', statusText: MISSING_STATUS_TEXT, caseType: 'MISSING_PERSON', back: '/missing-persons', backText: 'Back to Missing persons' },
};

function CasePage({ kind, user }) {
  const { id } = useParams();
  const config = KINDS[kind];
  const isModerator = canModerate(user);

  const [item, setItem] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [requests, setRequests] = useState([]);   // open requests for THIS case (moderators only)
  const [error, setError] = useState('');

  // Loads the case, its timeline and (for moderators) its open requests
  const load = useCallback(() => {
    Promise.all([
      api.get(`/${config.path}/${id}`),
      api.get(`/${config.path}/${id}/updates`),
      isModerator ? api.get('/requests') : Promise.resolve({ data: [] }),
    ])
      .then(([caseRes, updatesRes, requestsRes]) => {
        setError('');
        setItem(caseRes.data);
        setUpdates(updatesRes.data);
        setRequests(requestsRes.data.filter(r => r.caseType === config.caseType && String(r.caseId) === String(id)));
      })
      .catch(err => setError(err.response?.status === 404 ? 'This case was not found.' : 'Could not load the case. Is the backend running?'));
  }, [config, id, isModerator]);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return (
      <Page title="Case">
        <p className="error" role="alert">{error}</p>
        <Link className="btn btn-light btn-block" to={config.back}>{config.backText}</Link>
      </Page>
    );
  }
  if (!item) return <Page title="Case"><p>Loading...</p></Page>;

  const isMissing = kind === 'missing';
  const title = isMissing ? `${item.fullName}${item.age != null ? ` (${item.age})` : ''}` : (INCIDENT_TYPE_TEXT[item.incidentType] || item.incidentType);

  return (
    <Page title={title}>
      <span className={`badge badge-${item.status.toLowerCase()}`}>{config.statusText[item.status] || item.status}</span>

      <p style={{ marginTop: 12 }}>
        <strong>{isMissing ? 'Last seen:' : 'Where:'}</strong> {(isMissing ? item.lastSeenPlace : item.locationText) || 'Place not given'}<br />
        <small>{showDate(isMissing ? item.lastSeenDateTime : item.dateTimeReported)}</small>
      </p>
      {item.description && <p>{item.description}</p>}

      <StatusTimeline reportedAt={isMissing ? item.dateReported : item.dateTimeReported}
        updates={updates} statusText={config.statusText} />

      <OutcomePanel kind={kind} id={id} status={item.status} isModerator={isModerator}
        requests={requests} onChanged={load} />

      <Link className="btn btn-light btn-block" style={{ marginTop: 20 }} to={config.back}>{config.backText}</Link>
    </Page>
  );
}

export default CasePage;
