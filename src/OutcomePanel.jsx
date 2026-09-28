import { useState } from 'react';
import api from './api';
import Field from './Field';
import { readApiError } from './apiErrors';

// The outcome buttons on a case page. Two different things, depending on who is looking:
//   Moderator / administrator: a form to set the new status with a short note. The server checks the role.
//   Ordinary user: ONE button that only sends a request. Nothing changes publicly until a moderator confirms.
//
// kind = 'incident' or 'missing'   status = the current status   requests = open requests of this case
// onChanged() tells the page to reload the case and its timeline.
const CONFIG = {
  incident: {
    path: 'incidents',
    requestPath: 'help-request',
    requestButton: 'Help was received',
    isOpen: (status) => status !== 'RESOLVED' && status !== 'REJECTED',
    options: [
      { value: 'IN_PROGRESS', text: 'In progress' },
      { value: 'RESOLVED', text: 'Resolved' },
    ],
    noteHint: 'For example: Help received, or Police responded',
  },
  missing: {
    path: 'missing-persons',
    requestPath: 'found-request',
    requestButton: 'This person has been found',
    isOpen: (status) => status === 'MISSING',
    options: [
      { value: 'FOUND_SAFE', text: 'Found safe' },
      { value: 'CLOSED', text: 'Close the case (a reason is needed)' },
    ],
    noteHint: 'A short reason. It is needed to close a case.',
  },
};

function OutcomePanel({ kind, id, status, isModerator, requests, onChanged }) {
  const config = CONFIG[kind];
  const [newStatus, setNewStatus] = useState(config.options[0].value);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');       // green message
  const [problem, setProblem] = useState({ message: '', fields: {} });

  // Moderator: save the new status
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    setProblem({ message: '', fields: {} });
    try {
      await api.post(`/${config.path}/${id}/outcome`, { status: newStatus, note });
      setNote('');
      setMessage('Saved. The timeline was updated.');
      onChanged();
    } catch (err) {
      setProblem(readApiError(err));
    } finally {
      setBusy(false);
    }
  };

  // Moderator: the requests are not confirmed, so the case stays as it is
  const dismiss = async () => {
    setBusy(true);
    setMessage('');
    setProblem({ message: '', fields: {} });
    try {
      await api.post(`/${config.path}/${id}/requests/dismiss`);
      setMessage('The requests were closed. The case was not changed.');
      onChanged();
    } catch (err) {
      setProblem(readApiError(err));
    } finally {
      setBusy(false);
    }
  };

  // Ordinary user: send the request
  const sendRequest = async () => {
    setBusy(true);
    setMessage('');
    setProblem({ message: '', fields: {} });
    try {
      const res = await api.post(`/${config.path}/${id}/${config.requestPath}`);
      setMessage(res.data.message);
    } catch (err) {
      setProblem(readApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const feedback = (
    <>
      {message && <p className="success" role="status">{message}</p>}
      {(problem.message || problem.fields.note || problem.fields.status) && (
        <p className="error" role="alert">{problem.message || problem.fields.note || problem.fields.status}</p>
      )}
    </>
  );

  // ----- Moderator view -----
  if (isModerator) {
    return (
      <section className="panel" aria-labelledby="outcome-title">
        <h2 id="outcome-title">Update the outcome</h2>

        {requests.length > 0 && (
          <div className="notice">
            <p style={{ margin: 0 }}>
              <strong>{requests.length === 1 ? '1 request' : `${requests.length} requests`}</strong> from the
              community to confirm this outcome. Please check it, then save the new status below.
            </p>
            <button type="button" className="btn-light" style={{ marginTop: 10 }} onClick={dismiss} disabled={busy}>
              Not confirmed: close the requests
            </button>
          </div>
        )}

        <form onSubmit={save} noValidate>
          <div className="field">
            <label htmlFor="outcome-status">New status</label>
            <select id="outcome-status" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
              {config.options.map(o => <option key={o.value} value={o.value}>{o.text}</option>)}
            </select>
          </div>
          <Field id="outcome-note" label="Note" hint={config.noteHint} maxLength={300}
            value={note} onChange={e => setNote(e.target.value)} />
          {feedback}
          <button type="submit" className="btn-block" disabled={busy}>Save outcome</button>
        </form>
      </section>
    );
  }

  // ----- Ordinary user view: only when the case is still open -----
  if (!config.isOpen(status)) return null;
  return (
    <section className="panel" aria-labelledby="outcome-title">
      <h2 id="outcome-title">Do you know more?</h2>
      <p>Tell us, and a moderator will check it. Nothing changes on this page until they confirm.</p>
      {feedback}
      <button type="button" className="btn-block" onClick={sendRequest} disabled={busy}>
        {config.requestButton}
      </button>
    </section>
  );
}

export default OutcomePanel;
