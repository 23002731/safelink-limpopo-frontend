import { useCallback, useEffect, useState } from 'react';
import api from './api';
import Page from './Page';
import { INCIDENT_STATUS_TEXT, INCIDENT_TYPE_TEXT } from './statusText';

// Names for the rows the backend sends (the "key" of each row)
const TYPE_TEXT = {
  ...INCIDENT_TYPE_TEXT,
  MISSING_PERSON: 'Missing person (incident report)',
  MISSING_PERSON_CASE: 'Missing person cases',
};
const MISSING_TEXT = { STILL_MISSING: 'Still missing', FOUND_SAFE: 'Found safe' };

// "2026-09" becomes "Sep 2026"
const monthName = (key) => {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleString('en-ZA', { month: 'short', year: 'numeric' });
};

// One chart: bars made of plain <div>s, and the same numbers as a text table underneath.
// The backend sends a row as {key, value, text}. value is null when the count is below 5
// (text is then "fewer than 5"), so those rows get a short stub bar and the words.
function BarChart({ title, rows, label }) {
  const biggest = Math.max(1, ...rows.map(r => r.value ?? 0));
  const headingId = 'chart-' + title.replace(/\W+/g, '-');   // an id may not contain spaces
  return (
    <section className="stats-block" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>

      {/* The bars are only a picture; the table below says the same in words, so screen readers skip them */}
      <div className="bars" aria-hidden="true">
        {rows.map(r => (
          <div className="bar-row" key={r.key}>
            <span className="bar-label">{label(r.key)}</span>
            <span className="bar-track">
              <span className="bar-fill" style={{ width: r.value == null ? '3%' : `${Math.max(3, (r.value / biggest) * 100)}%` }} />
            </span>
            <span className="bar-value">{r.text}</span>
          </div>
        ))}
      </div>

      <table className="stats-table">
        <caption className="sr-only">{title}</caption>
        <thead><tr><th scope="col">Group</th><th scope="col">Reports</th></tr></thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.key}><th scope="row">{label(r.key)}</th><td>{r.text}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

// The public Statistics page (works without logging in).
function Statistics() {
  const [stats, setStats] = useState(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(() => {
    api.get('/stats')
      .then(res => { setStats(res.data); setLoadError(''); })
      .catch(() => setLoadError('Could not load the statistics. Is the backend running?'));
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <Page title="Statistics" lead="What the community has reported in Limpopo.">
      {/* This note must stay above the charts */}
      <p className="notice" style={{ marginTop: 0 }}>
        <strong>Community-submitted reports, not official crime statistics. Some are unverified.</strong>
      </p>

      {loadError && <p className="error" role="alert">{loadError}</p>}
      {!stats && !loadError && <p>Loading...</p>}

      {stats && (
        <>
          <section className="stats-block">
            <h2>Total reports</h2>
            <p className="big-number">{stats.totalReports.text}</p>
            <p>Incidents and missing person cases together.</p>
          </section>

          <BarChart title="Reports by type" rows={stats.byType} label={k => TYPE_TEXT[k] || k} />
          <BarChart title="Incidents by status" rows={stats.byStatus} label={k => INCIDENT_STATUS_TEXT[k] || k} />
          <BarChart title="Reports per month (last 6 months)" rows={stats.perMonth} label={monthName} />
          <BarChart title="Missing persons: still missing or found safe" rows={stats.missingPersons} label={k => MISSING_TEXT[k] || k} />

          <p>Numbers below 5 are shown as "fewer than 5" to protect people's privacy.</p>
        </>
      )}
    </Page>
  );
}

export default Statistics;
