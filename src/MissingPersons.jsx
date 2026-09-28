import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from './api';
import Page from './Page';

// The status is shown as a coloured badge AND as words, so colour is never the only clue.
const STATUS_TEXT = {
  MISSING: 'Missing',
  FOUND_SAFE: 'Found safe',
  FOUND_DECEASED: 'Found deceased',
  CLOSED: 'Closed',
};

// The "Missing persons" page: search box, a card for every case, and a button to report a new one.
function MissingPersons() {
  const [cases, setCases] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/missing-persons')
      .then(res => setCases(res.data))
      .catch(() => setLoadError('Could not load the cases. Is the backend running?'))
      .finally(() => setLoaded(true));
  }, []);

  // The search looks in the name, the place and the description. Newest cases first.
  const words = search.trim().toLowerCase();
  const shown = cases
    .filter(c => `${c.fullName} ${c.lastSeenPlace || ''} ${c.description || ''}`.toLowerCase().includes(words))
    .sort((a, b) => (b.dateReported || '').localeCompare(a.dateReported || ''));

  return (
    <Page title="Missing persons" lead="Search the cases, or report someone who is missing.">
      <Link className="btn btn-block" to="/missing-persons/report">Report a missing person</Link>

      <div className="field" style={{ marginTop: 20 }}>
        <label htmlFor="mp-search">Search by name or place</label>
        <input id="mp-search" type="search" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loadError && <p className="error" role="alert">{loadError}</p>}
      {loaded && !loadError && shown.length === 0 && (
        <p>{cases.length === 0 ? 'No missing person cases have been reported.' : 'No cases match your search.'}</p>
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
            {c.description && <p style={{ marginBottom: 0 }}>{c.description}</p>}
          </li>
        ))}
      </ul>
    </Page>
  );
}

export default MissingPersons;
