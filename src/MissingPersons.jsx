import { useEffect, useState } from 'react';
import api from './api';

function MissingPersons({ onClose }) {
  const [cases, setCases] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    fullName: '', age: '', description: '',
    lastSeenLatitude: '', lastSeenLongitude: '', lastSeenDateTime: ''
  });
  const [error, setError] = useState('');

  const fetchCases = () => {
    api.get('/missing-persons').then(res => setCases(res.data)).catch(console.error);
  };

  useEffect(() => { fetchCases(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/missing-persons', {
        fullName: form.fullName,
        age: form.age ? parseInt(form.age) : null,
        description: form.description,
        lastSeenLatitude: form.lastSeenLatitude ? parseFloat(form.lastSeenLatitude) : null,
        lastSeenLongitude: form.lastSeenLongitude ? parseFloat(form.lastSeenLongitude) : null,
        lastSeenDateTime: form.lastSeenDateTime,
      });
      fetchCases();
      setShowForm(false);
      setForm({ fullName: '', age: '', description: '', lastSeenLatitude: '', lastSeenLongitude: '', lastSeenDateTime: '' });
    } catch (err) {
      setError('Failed to submit. Check all required fields are filled correctly.');
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="missing-title">
        <h2 id="missing-title">Missing persons</h2>
        <button className={showForm ? 'btn-light' : ''} onClick={() => setShowForm(!showForm)} style={{ marginBottom: 15 }}>
          {showForm ? 'Cancel' : '+ Report a missing person'}
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} className="modal-form">
            {error && <p className="error" role="alert">{error}</p>}
            <div className="field">
              <label htmlFor="mp-name">Full name</label>
              <input id="mp-name" value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="mp-age">Age</label>
              <span className="hint">If you know it</span>
              <input id="mp-age" inputMode="numeric" value={form.age}
                onChange={e => setForm({ ...form, age: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="mp-description">Description</label>
              <span className="hint">Clothing, height, anything that helps</span>
              <textarea id="mp-description" value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="mp-lat">Last seen latitude</label>
              <input id="mp-lat" inputMode="decimal" value={form.lastSeenLatitude}
                onChange={e => setForm({ ...form, lastSeenLatitude: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="mp-lng">Last seen longitude</label>
              <input id="mp-lng" inputMode="decimal" value={form.lastSeenLongitude}
                onChange={e => setForm({ ...form, lastSeenLongitude: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="mp-when">Last seen (date and time)</label>
              <input id="mp-when" type="datetime-local" value={form.lastSeenDateTime}
                onChange={e => setForm({ ...form, lastSeenDateTime: e.target.value })} />
            </div>
            <button type="submit" className="btn-block">Submit</button>
          </form>
        )}

        <div>
          {cases.map(c => (
            <div key={c.id} className="case-card">
              <strong>{c.fullName}</strong> {c.age && `(${c.age})`} — <em>{c.status}</em>
              <p style={{ margin: '5px 0' }}>{c.description}</p>
              <small>Last seen: {c.lastSeenDateTime}</small>
            </div>
          ))}
        </div>

        <button className="btn-light btn-block" onClick={onClose} style={{ marginTop: 15 }}>Close</button>
      </div>
    </div>
  );
}

export default MissingPersons;
