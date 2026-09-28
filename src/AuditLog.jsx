import { useEffect, useState } from 'react';
import api from './api';
import Page from './Page';
import { AUDIT_ACTION_TEXT, showDate } from './statusText';
import { readApiError } from './apiErrors';

// The audit trail: the latest 100 entries, newest first, with a filter by action.
// Administrators only (the server checks this, and the page is hidden from others).
function AuditLog() {
  const [entries, setEntries] = useState([]);
  const [actions, setActions] = useState([]);
  const [action, setAction] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);

  // The names for the filter drop-down (once)
  useEffect(() => {
    api.get('/admin/audit/actions').then(res => setActions(res.data)).catch(() => setActions([]));
  }, []);

  // The entries: again when the filter changes or Refresh is pressed
  useEffect(() => {
    let stale = false;
    api.get('/admin/audit', { params: action ? { action } : {} })
      .then(res => { if (!stale) { setEntries(res.data); setLoadError(''); } })
      .catch(err => { if (!stale) setLoadError(readApiError(err).message); })
      .finally(() => { if (!stale) setLoaded(true); });
    return () => { stale = true; };
  }, [action, refreshCount]);

  return (
    <Page title="Audit log" lead="Who did what, and when. The latest 100 entries, newest first.">
      <div className="field">
        <label htmlFor="audit-action">Filter by action</label>
        <select id="audit-action" value={action} onChange={e => setAction(e.target.value)}>
          <option value="">All actions</option>
          {actions.map(name => <option key={name} value={name}>{AUDIT_ACTION_TEXT[name] || name}</option>)}
        </select>
      </div>
      <button type="button" className="btn-light btn-block" onClick={() => setRefreshCount(count => count + 1)}>Refresh</button>

      {loadError && <p className="error" role="alert" style={{ marginTop: 16 }}>{loadError}</p>}
      {loaded && !loadError && entries.length === 0 && <p style={{ marginTop: 16 }}>Nothing has been logged for this filter.</p>}

      <ul className="case-list" style={{ marginTop: 16 }}>
        {entries.map(entry => (
          <li key={entry.id} className="case-card audit-entry">
            <strong>{AUDIT_ACTION_TEXT[entry.action] || entry.action}</strong>
            <small>{showDate(entry.createdAt)}</small>
            <span>By {entry.username || 'unknown'}</span>
            <span>On {entry.entityType.replace('_', ' ').toLowerCase()}{entry.entityId != null && ` #${entry.entityId}`}</span>
            {entry.details && <span>{entry.details}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}

export default AuditLog;
