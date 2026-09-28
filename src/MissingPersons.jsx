import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from './api';
import Page from './Page';
import { MISSING_STATUS_TEXT as STATUS_TEXT, justSaved } from './statusText';

// The status is shown as a coloured badge AND as words, so colour is never the only clue.
// A closed case is shown as "Case closed" (never as "deceased").

// The "Missing persons" page: search box, a card for every case, and a button to report a new one.
function MissingPersons() {
  const [cases, setCases] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const location = useLocation();

  // The report page sends us here with the case it just saved ({newCase, at}).
  // We show "Report saved" only for a few seconds after that, so a page refresh later does not show it again.
  const [saved] = useState(() => justSaved(location, 'newCase'));

  // Load the list EVERY time the page is opened. location.key is new on every visit (also when the
  // "Missing persons" link is clicked again while already on this page), so the list is never stale.
  // The Refresh button changes refreshCount, which loads the list again.
  const [refreshCount, setRefreshCount] = useState(0);
  useEffect(() => {
    let stale = false;   // ignore an answer that arrives after we have already asked again
    api.get('/missing-persons')
      .then(res => { if (!stale) { setCases(res.data); setLoadError(''); } })
      .catch(() => { if (!stale) setLoadError('Could not load the cases. Is the backend running?'); })
      .finally(() => { if (!stale) setLoaded(true); });
    return () => { stale = true; };
  }, [location.key, refreshCount]);

  // The search looks in the name, the place and the description. Newest cases first.
  const words = search.trim().toLowerCase();
  // The case that was just saved always goes first (and is shown even if the list did not include it).
  const all = saved && !cases.some(c => c.id === saved.id) ? [saved, ...cases] : cases;
  const first = (c) => (saved && c.id === saved.id ? 1 : 0);
  const shown = all
    .filter(c => `${c.fullName} ${c.lastSeenPlace || ''} ${c.description || ''}`.toLowerCase().includes(words))
    .sort((a, b) => first(b) - first(a) || (b.dateReported || '').localeCompare(a.dateReported || ''));

  return (
    <Page title="Missing persons" lead="Search the cases, or report someone who is missing.">
      {saved && <p className="success" role="status">Report saved. {saved.fullName} is at the top of the list.</p>}
      <Link className="btn btn-block" to="/missing-persons/report">Report a missing person</Link>
      <button type="button" className="btn-light btn-block" style={{ marginTop: 10 }}
        onClick={() => setRefreshCount(count => count + 1)}>Refresh the list</button>

      <div className="field" style={{ marginTop: 20 }}>
        <label htmlFor="mp-search">Search by name or place</label>
        <input id="mp-search" type="search" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loadError && <p className="error" role="alert">{loadError}</p>}
      {loaded && !loadError && shown.length === 0 && (
        <p>{all.length === 0 ? 'No missing person cases have been reported.' : 'No cases match your search.'}</p>
      )}

      <ul className="case-list">
        {shown.map(c => (
          <li key={c.id} className="case-card">
            <h2>{c.fullName}{c.age != null && ` (${c.age})`}</h2>
            <span className={`badge badge-${c.status.toLowerCase()}`}>{STATUS_TEXT[c.status] || c.status}</span>
            <p style={{ marginTop: 10 }}>
              <strong>Last seen:</strong> {c.lastSeenPlace || 'Place not given'}<br />
              <small>{new Date(c.lastSeenDateTime).toLocaleString('en-ZA')}</small>
            </p>
            {c.description && <p>{c.description}</p>}
            <Link className="btn btn-light btn-block" to={`/missing-persons/${c.id}`}>View case and timeline</Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export default MissingPersons;
