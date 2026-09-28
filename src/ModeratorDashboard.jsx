import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from './api';
import Page from './Page';
import Field from './Field';
import { INCIDENT_TYPE_TEXT, showDate } from './statusText';
import { readApiError } from './apiErrors';

// Names for the "missing person outcome" rows
const MISSING_TEXT = { MISSING: 'Still missing', FOUND_SAFE: 'Found safe', CLOSED: 'Closed' };

const NO_FILTERS = { type: '', place: '', from: '', to: '' };

// The moderator dashboard (moderators and administrators; the server checks this too):
//   numbers on top, then the queue of PENDING incidents with filters, Verify, Reject and Assign.
function ModeratorDashboard() {
  const [stats, setStats] = useState(null);
  const [queue, setQueue] = useState([]);
  const [moderators, setModerators] = useState([]);
  const [loadError, setLoadError] = useState('');

  const [filters, setFilters] = useState(NO_FILTERS);   // what is typed in the filter boxes
  const [applied, setApplied] = useState(NO_FILTERS);   // what the queue is really filtered by
  const [refreshCount, setRefreshCount] = useState(0);

  const [message, setMessage] = useState('');           // green message after an action
  const [problem, setProblem] = useState('');           // red message when an action was refused
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(null);     // id of the incident whose reject box is open
  const [reason, setReason] = useState('');

  // Load the queue (with the applied filters), the numbers and the moderators
  useEffect(() => {
    let stale = false;
    const params = Object.fromEntries(Object.entries(applied).filter(([, value]) => value));
    Promise.all([api.get('/moderator/queue', { params }), api.get('/moderator/stats'), api.get('/moderator/moderators')])
      .then(([queueRes, statsRes, moderatorsRes]) => {
        if (stale) return;
        setQueue(queueRes.data);
        setStats(statsRes.data);
        setModerators(moderatorsRes.data);
        setLoadError('');
      })
      .catch(err => { if (!stale) setLoadError(readApiError(err).message); });
    return () => { stale = true; };
  }, [applied, refreshCount]);

  const reload = useCallback(() => setRefreshCount(count => count + 1), []);

  // Runs one action (verify / reject / assign), shows the result and reloads
  const act = async (request, doneText) => {
    setBusy(true);
    setMessage('');
    setProblem('');
    try {
      await request();
      setMessage(doneText);
      setRejecting(null);
      setReason('');
      reload();
    } catch (err) {
      const p = readApiError(err);
      setProblem(p.message || p.fields.reason || 'The action was not saved.');
    } finally {
      setBusy(false);
    }
  };

  const verify = (id) => act(() => api.post(`/moderator/incidents/${id}/verify`), 'Incident verified.');
  const reject = (id) => act(() => api.post(`/moderator/incidents/${id}/reject`, { reason }), 'Incident rejected. The reason was saved.');
  const assign = (id, moderatorId) =>
    act(() => api.post(`/moderator/incidents/${id}/assign`, { moderatorId: moderatorId ? Number(moderatorId) : null }),
      moderatorId ? 'Incident assigned.' : 'Assignment removed.');

  const edit = (name, value) => setFilters({ ...filters, [name]: value });
  const applyFilters = (e) => { e.preventDefault(); setApplied(filters); };
  const clearFilters = () => { setFilters(NO_FILTERS); setApplied(NO_FILTERS); };

  return (
    <Page wide title="Moderator dashboard" lead="Check new reports and decide what happens to them.">
      {loadError && <p className="error" role="alert">{loadError}</p>}

      {/* ---- The numbers ---- */}
      {stats && (
        <section className="panel" style={{ marginTop: 0 }} aria-labelledby="dash-numbers">
          <h2 id="dash-numbers">The numbers</h2>
          <div className="dash-numbers">
            <p><span className="big-number">{stats.pendingTotal}</span>waiting in the queue</p>
            <p>
              <span className="big-number">{stats.averageHoursToVerify == null ? '-' : `${stats.averageHoursToVerify} h`}</span>
              average time from report to verification
              {stats.verifiedCount > 0 && <small> (from {stats.verifiedCount} verified)</small>}
            </p>
          </div>

          <div className="dash-tables">
            <table className="stats-table">
              <caption><strong>Unresolved incidents by type</strong></caption>
              <thead><tr><th scope="col">Type</th><th scope="col">Unresolved</th></tr></thead>
              <tbody>
                {stats.unresolvedByType.map(row => (
                  <tr key={row.key}><th scope="row">{INCIDENT_TYPE_TEXT[row.key] || row.key}</th><td>{row.count}</td></tr>
                ))}
              </tbody>
            </table>
            <table className="stats-table">
              <caption><strong>Missing person outcomes</strong></caption>
              <thead><tr><th scope="col">Outcome</th><th scope="col">Cases</th></tr></thead>
              <tbody>
                {stats.missingPersons.map(row => (
                  <tr key={row.key}><th scope="row">{MISSING_TEXT[row.key] || row.key}</th><td>{row.count}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---- The queue ---- */}
      <section className="panel" aria-labelledby="dash-queue">
        <h2 id="dash-queue">Queue: incidents waiting for review</h2>

        <form onSubmit={applyFilters} className="filter-form">
          <div className="field">
            <label htmlFor="filter-type">Type</label>
            <select id="filter-type" value={filters.type} onChange={e => edit('type', e.target.value)}>
              <option value="">All types</option>
              {Object.entries(INCIDENT_TYPE_TEXT).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </div>
          <Field id="filter-place" label="Place contains" value={filters.place}
            onChange={e => edit('place', e.target.value)} />
          <Field id="filter-from" label="Reported from" type="date" value={filters.from}
            onChange={e => edit('from', e.target.value)} />
          <Field id="filter-to" label="Reported until" type="date" value={filters.to}
            onChange={e => edit('to', e.target.value)} />
          <div className="row-buttons">
            <button type="submit">Apply filters</button>
            <button type="button" className="btn-light" onClick={clearFilters}>Clear filters</button>
            <button type="button" className="btn-light" onClick={reload}>Refresh</button>
          </div>
        </form>

        {message && <p className="success" role="status">{message}</p>}
        {problem && <p className="error" role="alert">{problem}</p>}
        {!loadError && queue.length === 0 && <p>Nothing is waiting. Well done.</p>}

        <ul className="case-list">
          {queue.map(item => (
            <li key={item.id} className="case-card">
              <h3>{INCIDENT_TYPE_TEXT[item.incidentType] || item.incidentType}</h3>
              <p style={{ marginBottom: 6 }}>
                <strong>{item.locationText || 'Place not given'}</strong><br />
                <small>{showDate(item.dateTimeReported)}</small>
              </p>
              <p>{item.description}</p>

              <div className="field">
                <label htmlFor={`assign-${item.id}`}>Assigned to</label>
                <select id={`assign-${item.id}`} value={moderators.find(m => m.username === item.assignedTo)?.id || ''}
                  disabled={busy} onChange={e => assign(item.id, e.target.value)}>
                  <option value="">Nobody</option>
                  {moderators.map(m => <option key={m.id} value={m.id}>{m.username}</option>)}
                </select>
              </div>

              {item.reportedByMe ? (
                <p className="notice" style={{ margin: '0 0 10px' }}>You sent this report, so another moderator must verify or reject it.</p>
              ) : rejecting === item.id ? (
                <div className="side-form" style={{ marginTop: 0 }}>
                  <Field id={`reason-${item.id}`} label="Reason for rejecting" maxLength={300}
                    hint="Short and plain. It is also shown on the public timeline of this incident."
                    value={reason} onChange={e => setReason(e.target.value)} />
                  <div className="row-buttons">
                    <button type="button" className="btn-red" disabled={busy || !reason.trim()} onClick={() => reject(item.id)}>Confirm reject</button>
                    <button type="button" className="btn-light" onClick={() => { setRejecting(null); setReason(''); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="row-buttons" style={{ marginTop: 0 }}>
                  <button type="button" disabled={busy} onClick={() => verify(item.id)}>Verify</button>
                  <button type="button" className="btn-light" disabled={busy}
                    onClick={() => { setRejecting(item.id); setReason(''); setProblem(''); }}>Reject</button>
                </div>
              )}
              <Link className="btn btn-light btn-block" style={{ marginTop: 10 }} to={`/incidents/${item.id}`}>Open the incident page</Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

export default ModeratorDashboard;
