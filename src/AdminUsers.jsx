import { useEffect, useState } from 'react';
import api from './api';
import Page from './Page';
import { ROLE_TEXT, showDate } from './statusText';
import { readApiError } from './apiErrors';

// One user in the list. The role can be changed with the drop-down and "Save role";
// the account can be switched off or on. The server refuses the unsafe changes
// (your own role, the last administrator) and its message is shown.
function UserCard({ person, isMe, busy, onRole, onActive }) {
  const [role, setRole] = useState(person.role);

  return (
    <li className="case-card">
      <h2>{person.username}{isMe && ' (you)'}</h2>
      <p>
        <span className={`badge ${person.active ? 'badge-resolved' : 'badge-rejected'}`}>
          {person.active ? 'Active' : 'Deactivated'}
        </span>{' '}
        <small>Registered {showDate(person.dateRegistered)}</small>
      </p>

      <div className="field">
        <label htmlFor={`role-${person.id}`}>Role of {person.username}</label>
        <select id={`role-${person.id}`} value={role} disabled={busy || isMe} onChange={e => setRole(e.target.value)}>
          {Object.entries(ROLE_TEXT).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      </div>

      {isMe ? (
        <p className="notice" style={{ margin: 0 }}>You cannot change your own role or deactivate yourself.</p>
      ) : (
        <div className="row-buttons" style={{ marginTop: 0 }}>
          <button type="button" disabled={busy || role === person.role} onClick={() => onRole(person, role)}>Save role</button>
          <button type="button" className={person.active ? 'btn-red' : 'btn-light'} disabled={busy}
            onClick={() => onActive(person, !person.active)}>
            {person.active ? 'Deactivate account' : 'Reactivate account'}
          </button>
        </div>
      )}
    </li>
  );
}

// "Users and roles": administrators only (the server checks this, this page is also hidden from others).
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const me = localStorage.getItem('username');

  useEffect(() => {
    let stale = false;
    api.get('/admin/users')
      .then(res => { if (!stale) { setUsers(res.data); setLoadError(''); } })
      .catch(err => { if (!stale) setLoadError(readApiError(err).message); })
      .finally(() => { if (!stale) setLoaded(true); });
    return () => { stale = true; };
  }, [refreshCount]);

  // Sends one change, shows the answer and reloads the list
  const change = async (request, doneText) => {
    setBusy(true);
    setMessage('');
    setProblem('');
    try {
      await request();
      setMessage(doneText);
      setRefreshCount(count => count + 1);
    } catch (err) {
      const p = readApiError(err);
      setProblem(p.message || p.fields.role || 'The change was not saved.');
      setRefreshCount(count => count + 1);   // show the real state again
    } finally {
      setBusy(false);
    }
  };

  const changeRole = (person, role) =>
    change(() => api.patch(`/admin/users/${person.id}/role`, { role }), `${person.username} is now: ${ROLE_TEXT[role]}.`);
  const setActive = (person, active) =>
    change(() => api.patch(`/admin/users/${person.id}/active`, { active }),
      `${person.username} was ${active ? 'reactivated' : 'deactivated'}.`);

  return (
    <Page title="Users and roles" lead="Change what people can do, or switch an account off. Every change is written to the audit log.">
      <button type="button" className="btn-light btn-block" onClick={() => setRefreshCount(count => count + 1)}>Refresh</button>

      {message && <p className="success" role="status" style={{ marginTop: 16 }}>{message}</p>}
      {problem && <p className="error" role="alert" style={{ marginTop: 16 }}>{problem}</p>}
      {loadError && <p className="error" role="alert" style={{ marginTop: 16 }}>{loadError}</p>}
      {loaded && !loadError && users.length === 0 && <p>No users found.</p>}

      <ul className="case-list" style={{ marginTop: 16 }}>
        {/* key includes the role and status, so a card starts from the saved values after a reload */}
        {users.map(person => (
          <UserCard key={`${person.id}-${person.role}-${person.active}`} person={person}
            isMe={person.username === me} busy={busy} onRole={changeRole} onActive={setActive} />
        ))}
      </ul>
    </Page>
  );
}

export default AdminUsers;
