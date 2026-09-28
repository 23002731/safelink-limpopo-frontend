import { showDate } from './statusText';

// A small timeline of a case: when it was reported, then every status change with its note.
// The backend does not send who made a change, so no names are shown here.
// updates = [{status, note, changedAt}] oldest first; statusText = the status names for this kind of case.
function StatusTimeline({ reportedAt, updates, statusText }) {
  return (
    <section aria-labelledby="timeline-title">
      <h2 id="timeline-title">Timeline</h2>
      <ol className="timeline">
        <li>
          <strong>Reported</strong>
          <small>{showDate(reportedAt)}</small>
        </li>
        {updates.map((u, index) => (
          <li key={index}>
            <strong>{statusText[u.status] || u.status}</strong>
            <small>{showDate(u.changedAt)}</small>
            {u.note && <span>{u.note}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default StatusTimeline;
