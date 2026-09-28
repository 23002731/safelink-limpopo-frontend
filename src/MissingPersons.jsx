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
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
    }}>
      <div style={{ background: 'white', padding: 20, borderRadius: 8, width: 500, maxHeight: '80vh', overflowY: 'auto' }}>
        <h2>Missing Persons</h2>
        <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: 15 }}>
          {showForm ? 'Cancel' : '+ Report Missing Person'}
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ marginBottom: 20, border: '1px solid #ddd', padding: 15, borderRadius: 5 }}>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <input placeholder="Full Name" value={form.fullName}
              onChange={e => setForm({ ...form, fullName: e.target.value })}
              style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
            <input placeholder="Age" value={form.age}
              onChange={e => setForm({ ...form, age: e.target.value })}
              style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
            <textarea placeholder="Description" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
            <input placeholder="Last Seen Latitude" value={form.lastSeenLatitude}
              onChange={e => setForm({ ...form, lastSeenLatitude: e.target.value })}
              style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
            <input placeholder="Last Seen Longitude" value={form.lastSeenLongitude}
              onChange={e => setForm({ ...form, lastSeenLongitude: e.target.value })}
              style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
            <input type="datetime-local" value={form.lastSeenDateTime}
              onChange={e => setForm({ ...form, lastSeenDateTime: e.target.value })}
              style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
            <button type="submit" style={{ width: '100%', padding: 10 }}>Submit</button>
          </form>
        )}

        <div>
          {cases.map(c => (
            <div key={c.id} style={{ border: '1px solid #eee', padding: 10, marginBottom: 8, borderRadius: 5 }}>
              <strong>{c.fullName}</strong> {c.age && `(${c.age})`} — <em>{c.status}</em>
              <p style={{ margin: '5px 0' }}>{c.description}</p>
              <small>Last seen: {c.lastSeenDateTime}</small>
            </div>
          ))}
        </div>

        <button onClick={onClose} style={{ width: '100%', padding: 10, marginTop: 15 }}>Close</button>
      </div>
    </div>
  );
}

export default MissingPersons;