import { useEffect, useState } from 'react';
import api from './api';
import Field from './Field';
import AlsoCall from './AlsoCall';
import SendByPhone from './SendByPhone';
import { readApiError } from './apiErrors';
import { displayPhone, locationText, sosErrorText } from './sosMessage';

const MAX_CONTACTS = 5;

const RELATIONSHIPS = [
  ['PARTNER', 'Partner'],
  ['PARENT', 'Parent'],
  ['SIBLING', 'Sibling'],
  ['FRIEND', 'Friend'],
  ['NEIGHBOUR', 'Neighbour'],
  ['OTHER', 'Other'],
];
const relationshipName = (value) => (RELATIONSHIPS.find(r => r[0] === value) || [value, value])[1];

const EMPTY_FORM = { name: '', relationship: 'FRIEND', phone: '', email: '' };

// Asks the browser for the location once. Gives back a promise: coords, or an error if refused.
function askForLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('unavailable')); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });
}

// The "Trusted contacts" page: add / change / delete contacts, share my location once,
// and see or delete the SOS history. Shown as a pop-up window like the other pages.
function TrustedContacts({ onClose }) {
  const username = localStorage.getItem('username') || 'Someone';

  const [contacts, setContacts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loadError, setLoadError] = useState('');

  // The add / edit form. editing = null (closed), 'new', or the id of the contact being changed.
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState({ message: '', fields: {} });

  // Share my location
  const [chosen, setChosen] = useState([]);          // ids of the contacts to share with
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const [shared, setShared] = useState(null);        // { result, coords } after sharing

  const [notice, setNotice] = useState('');          // a short success message

  const loadContacts = () =>
    api.get('/contacts')
      .then((res) => { setContacts(res.data); setChosen(res.data.map(c => c.id)); })
      .catch((err) => setLoadError(sosErrorText(err)));
  const loadHistory = () =>
    api.get('/sos').then((res) => setHistory(res.data)).catch(() => setHistory([]));

  useEffect(() => { loadContacts(); loadHistory(); }, []);

  // Escape closes the page
  useEffect(() => {
    const closeOnEscape = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  // ---------- add / change / delete a contact ----------

  const openForm = (contact) => {
    setNotice('');
    setFormError({ message: '', fields: {} });
    setForm(contact
      ? { name: contact.name, relationship: contact.relationship, phone: contact.phone, email: contact.email }
      : EMPTY_FORM);
    setEditing(contact ? contact.id : 'new');
  };

  const saveContact = async (e) => {
    e.preventDefault();
    setFormError({ message: '', fields: {} });
    try {
      if (editing === 'new') await api.post('/contacts', form);
      else await api.put(`/contacts/${editing}`, form);
      setNotice(editing === 'new'
        ? 'Contact added. We emailed them to say you added them.'
        : 'Contact saved.');
      setEditing(null);
      loadContacts();
    } catch (err) {
      setFormError(readApiError(err));
    }
  };

  const deleteContact = async (contact) => {
    if (!window.confirm(`Delete ${contact.name} from your trusted contacts?`)) return;
    try {
      await api.delete(`/contacts/${contact.id}`);
      setNotice(`${contact.name} was deleted.`);
      loadContacts();
    } catch (err) {
      setLoadError(sosErrorText(err));
    }
  };

  // ---------- SOS history ----------

  const deleteHistory = async () => {
    if (!window.confirm('Delete your SOS history?')) return;
    try {
      await api.delete('/sos');
      setNotice('Your SOS history was deleted. Any SOS from the last hour stays in the list without its location, because the hourly limit needs it.');
      loadHistory();
    } catch (err) {
      setLoadError(sosErrorText(err));
    }
  };

  // ---------- share my location (one time) ----------

  const toggleChosen = (id) =>
    setChosen(chosen.includes(id) ? chosen.filter(x => x !== id) : [...chosen, id]);

  const shareLocation = async () => {
    setShareError('');
    setShared(null);
    setSharing(true);

    // Step 1: the location (here, "no" means we cannot share anything)
    let coords;
    try {
      coords = await askForLocation();
    } catch {
      setShareError('We could not get your location. Please allow location access in your browser and try again.');
      setSharing(false);
      return;
    }

    // Step 2: ask the backend to email the map link
    try {
      const res = await api.post('/share-location', { ...coords, contactIds: chosen });
      setShared({ result: res.data, coords });   // kept only on this screen, never stored
    } catch (err) {
      setShareError(sosErrorText(err));
    } finally {
      setSharing(false);
    }
  };

  const contactsToShareWith = contacts.filter(c => chosen.includes(c.id));

  return (
    <div className="modal-backdrop">
      <div className="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="contacts-title">
        <h2 id="contacts-title">Trusted contacts</h2>
        <p>
          These are the people who get an email when you press <strong>SOS</strong> or choose to share your location.
          SOS emails your trusted contacts only. It does <strong>not</strong> call the police or an ambulance.
        </p>
        <AlsoCall />

        {/* Privacy notice (POPIA) in plain language */}
        <section className="notice" aria-labelledby="privacy-title">
          <h3 id="privacy-title">Your privacy (POPIA)</h3>
          <ul>
            <li><strong>What we keep:</strong> for each contact, their name, how they are related to you, their cell number and
              their email address. For each SOS: the time, how many contacts were emailed, and your location only if you shared it.
              We do not keep the text of your SOS message.</li>
            <li><strong>Why:</strong> only to email your contacts when you press SOS or share your location, and to show you your history.
              We do not use it for anything else and we do not give it to anyone else.</li>
            <li><strong>Your contacts are told:</strong> each contact gets an email when you add them, with a link to remove themselves.
              Please add only people who know about it.</li>
            <li><strong>Share my location</strong> sends one message. We do not follow you and we do not keep that location.</li>
            <li><strong>You are in control:</strong> you can delete any contact, and your SOS history, at any time on this page.</li>
          </ul>
        </section>

        {notice && <p className="success" role="status">{notice}</p>}
        {loadError && <p className="error" role="alert">{loadError}</p>}

        {/* ---- The contact list ---- */}
        <h3>Your contacts ({contacts.length} of {MAX_CONTACTS})</h3>
        {contacts.length === 0 && <p>You have no trusted contacts yet. Add someone you trust.</p>}
        <ul className="contact-list">
          {contacts.map((c) => (
            <li key={c.id}>
              <strong>{c.name}</strong> ({relationshipName(c.relationship)})<br />
              Cell: <a href={`tel:${c.phone}`}>{displayPhone(c.phone)}</a><br />
              Email: {c.email}
              <div className="row-buttons">
                <button className="btn-light" onClick={() => openForm(c)}>
                  Change<span className="sr-only"> {c.name}</span>
                </button>
                <button className="btn-light" onClick={() => deleteContact(c)}>
                  Delete<span className="sr-only"> {c.name}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* ---- Add / change form ---- */}
        {editing === null && contacts.length < MAX_CONTACTS && (
          <button className="btn-block" onClick={() => openForm(null)}>+ Add a trusted contact</button>
        )}
        {editing === null && contacts.length >= MAX_CONTACTS && (
          <p>You have {MAX_CONTACTS} contacts, which is the most you can have. Delete one to add another.</p>
        )}

        {editing !== null && (
          <form onSubmit={saveContact} className="modal-form" noValidate>
            <h3>{editing === 'new' ? 'Add a trusted contact' : 'Change this contact'}</h3>
            {formError.message && <p className="error" role="alert">{formError.message}</p>}
            <Field id="tc-name" label="Name" autoComplete="off" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} error={formError.fields.name} />
            <div className="field">
              <label htmlFor="tc-relationship">How are they related to you?</label>
              <select id="tc-relationship" value={form.relationship}
                onChange={(e) => setForm({ ...form, relationship: e.target.value })}>
                {RELATIONSHIPS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              {formError.fields.relationship && <p className="field-error" role="alert">{formError.fields.relationship}</p>}
            </div>
            <Field id="tc-phone" label="Cell number" hint="For example 082 123 4567" type="tel" inputMode="tel"
              autoComplete="off" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} error={formError.fields.phone} />
            <Field id="tc-email" label="Email address" type="email" autoComplete="off" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} error={formError.fields.email} />
            <button type="submit" className="btn-block" style={{ marginBottom: 10 }}>Save contact</button>
            <button type="button" className="btn-light btn-block" onClick={() => setEditing(null)}>Cancel</button>
          </form>
        )}

        {/* ---- Share my location ---- */}
        {contacts.length > 0 && (
          <section className="panel" aria-labelledby="share-title">
            <h3 id="share-title">Share my location</h3>
            <p>
              Sends <strong>one</strong> email with a map link to the people you choose. We do not follow you
              and we do not keep your location. Your browser will ask you to allow location access.
            </p>
            <fieldset className="choose-contacts">
              <legend>Who should get it?</legend>
              {contacts.map((c) => (
                <label key={c.id} className="check">
                  <input type="checkbox" checked={chosen.includes(c.id)} onChange={() => toggleChosen(c.id)} />
                  {c.name}
                </label>
              ))}
            </fieldset>
            {shareError && <p className="error" role="alert">{shareError}</p>}
            <button className="btn-block" onClick={shareLocation} disabled={sharing || chosen.length === 0}>
              {sharing ? 'Sharing...' : 'Share my location now'}
            </button>

            {shared && (
              <div>
                <p className="success" role="status">
                  Location emailed to: <strong>{shared.result.emailed.join(', ')}</strong>.
                </p>
                {shared.result.failed.length > 0 && (
                  <p className="error" role="alert">We could NOT email: {shared.result.failed.join(', ')}.</p>
                )}
                <h4>Or send it yourself</h4>
                <ul className="contact-list">
                  {contactsToShareWith.map((c) => (
                    <li key={c.id}>
                      <strong>{c.name}</strong>
                      <SendByPhone contact={c} text={locationText(username, shared.coords)} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* ---- SOS history ---- */}
        <section className="panel" aria-labelledby="history-title">
          <h3 id="history-title">SOS history</h3>
          {history.length === 0 && <p>You have not sent an SOS.</p>}
          <ul className="history-list">
            {history.map((h) => (
              <li key={h.id}>
                {new Date(h.sentAt).toLocaleString('en-ZA')}: emailed {h.numberSent} {h.numberSent === 1 ? 'contact' : 'contacts'},
                {' '}{h.locationShared ? 'location shared' : 'no location'}
              </li>
            ))}
          </ul>
          {history.length > 0 && (
            <button className="btn-light btn-block" onClick={deleteHistory}>Delete my SOS history</button>
          )}
        </section>

        <button className="btn-light btn-block" onClick={onClose} style={{ marginTop: 15 }}>Close</button>
      </div>
    </div>
  );
}

export default TrustedContacts;
