import { useEffect, useState } from 'react';
import api from './api';
import AlsoCall from './AlsoCall';
import Icon from './Icon';
import SendByPhone from './SendByPhone';
import { sosText, sosErrorText } from './sosMessage';

// How long the person has to cancel, and how long we wait for the browser location.
const COUNTDOWN_SECONDS = 5;
const LOCATION_WAIT_MS = 15000;

// The big red SOS button (used on the Home page and in the Safety Hub).
//   variant = 'card' (the big red card on the Home page)  or  'inline' (in the Safety Hub, with a message box)
// Pressing it opens the SosDialog, which starts the 5-second countdown.
function SosButton({ variant }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <>
      {variant === 'inline' && (
        <div className="field">
          <label htmlFor="sos-message">Message for your trusted contacts (optional)</label>
          <span className="hint">For example: "I am at the taxi rank and feel unsafe"</span>
          <textarea id="sos-message" maxLength={500} value={message}
            onChange={(e) => setMessage(e.target.value)} />
        </div>
      )}
      {variant === 'card' ? (
        // The most prominent card on the Home page (same shape as the other action cards)
        <button className="action-card sos-card" onClick={() => setOpen(true)}>
          <Icon name="alert" />
          <span className="action-title">SOS</span>
          <span className="action-hint">Tell my trusted contacts</span>
        </button>
      ) : (
        <button className="btn-red sos-btn sos-inline" onClick={() => setOpen(true)}>
          SOS
          <span className="sos-sub">Tell my trusted contacts</span>
        </button>
      )}
      {open && <SosDialog message={message.trim()} onClose={() => setOpen(false)} />}
    </>
  );
}

// The SOS steps, in order:
//   countdown -> locating -> sending -> done   (or "error")
// Closing the dialog during the countdown or while asking for the location cancels the SOS.
function SosDialog({ message, onClose }) {
  const loggedIn = !!localStorage.getItem('token');
  const username = localStorage.getItem('username') || 'Someone';

  const [phase, setPhase] = useState(loggedIn ? 'countdown' : 'needLogin');
  const [seconds, setSeconds] = useState(COUNTDOWN_SECONDS);
  const [coords, setCoords] = useState(null);      // the location we sent, or null
  const [result, setResult] = useState(null);      // the backend's answer: who was emailed
  const [error, setError] = useState('');
  const [contacts, setContacts] = useState([]);    // for the SMS / WhatsApp buttons

  // Escape cancels (but not while the SOS is being sent, so the person always sees the answer)
  useEffect(() => {
    const cancelOnEscape = (e) => { if (e.key === 'Escape' && phase !== 'sending') onClose(); };
    window.addEventListener('keydown', cancelOnEscape);
    return () => window.removeEventListener('keydown', cancelOnEscape);
  }, [onClose, phase]);

  // Step 1: count down 5, 4, 3, 2, 1 (the person can cancel any time)
  useEffect(() => {
    if (phase !== 'countdown') return;
    const timer = setTimeout(() => {
      if (seconds > 1) setSeconds(seconds - 1);
      else setPhase('locating');   // the countdown is over
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase, seconds]);

  // Step 2 + 3: ask the browser for the location, then send. If the person says no, or the
  // browser does not answer in time, we send WITHOUT the location - the SOS must always go.
  useEffect(() => {
    if (phase !== 'locating') return;
    let finished = false;   // makes sure we send only once

    const send = (position) => {
      if (finished) return;
      finished = true;
      clearTimeout(waitTimer);
      setPhase('sending');

      const found = position ? { latitude: position.latitude, longitude: position.longitude } : null;
      setCoords(found);
      api.post('/sos', { ...(found || {}), message: message || undefined })
        .then((res) => { setResult(res.data); setPhase('done'); })
        .catch((err) => { setError(sosErrorText(err)); setPhase('error'); });
    };

    const waitTimer = setTimeout(() => send(null), LOCATION_WAIT_MS);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => send(pos.coords),
        () => send(null),   // refused or not available
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      );
    } else {
      send(null);
    }

    // Cancelled (dialog closed) before we sent: stop, and send nothing
    return () => { finished = true; clearTimeout(waitTimer); };
  }, [phase, message]);

  // After sending (or failing) load the contacts, so the person can also message them by SMS / WhatsApp
  useEffect(() => {
    if (phase !== 'done' && phase !== 'error') return;
    api.get('/contacts').then((res) => setContacts(res.data)).catch(() => setContacts([]));
  }, [phase]);

  const canCancel = phase === 'countdown' || phase === 'locating';
  const fallbackText = sosText(username, message, coords);

  return (
    <div className="modal-backdrop sos-backdrop">
      <div className="modal sos-dialog" role="alertdialog" aria-modal="true" aria-labelledby="sos-dialog-title">

        {phase === 'needLogin' && (
          <>
            <h2 id="sos-dialog-title">Log in to use SOS</h2>
            <p>SOS emails your trusted contacts, so we need to know who you are. Please log in first.</p>
          </>
        )}

        {phase === 'countdown' && (
          <>
            <h2 id="sos-dialog-title">Sending SOS in</h2>
            <p className="sos-count" role="timer" aria-live="off">{seconds}</p>
            <p>Your trusted contacts will get an email from you. Press Cancel if this was a mistake.</p>
            <p className="sos-why">
              After the countdown your browser will ask for your location. We use it only to put a map
              link in the message to your trusted contacts. If you say no, the message is still sent, without a map link.
            </p>
          </>
        )}

        {phase === 'locating' && (
          <>
            <h2 id="sos-dialog-title">Getting your location</h2>
            <p role="status">
              Please choose <strong>Allow</strong> if your browser asks to share your location. It is used only
              for the map link in the message. If you say no, the SOS is sent without it.
            </p>
          </>
        )}

        {phase === 'sending' && (
          <>
            <h2 id="sos-dialog-title">Sending...</h2>
            <p role="status">Emailing your trusted contacts.</p>
          </>
        )}

        {phase === 'done' && result && (
          <>
            <h2 id="sos-dialog-title">SOS sent</h2>
            <p className="success" role="status">
              Emailed to: <strong>{result.emailed.join(', ')}</strong>.
              {' '}{result.locationShared ? 'Your location was included.' : 'Your location was not included.'}
            </p>
            {result.failed.length > 0 && (
              <p className="error" role="alert">
                We could NOT email: {result.failed.join(', ')}. Use the buttons below to message them yourself.
              </p>
            )}
          </>
        )}

        {phase === 'error' && (
          <>
            <h2 id="sos-dialog-title">SOS not sent</h2>
            <p className="error" role="alert">{error}</p>
          </>
        )}

        {/* What SOS does and does not do - the same words on every screen after sending */}
        {(phase === 'done' || phase === 'error') && (
          <p>SOS only emails your trusted contacts. It does <strong>not</strong> call the police or an ambulance.</p>
        )}

        {/* The free fallbacks: message each contact from your own phone */}
        {(phase === 'done' || phase === 'error') && contacts.length > 0 && (
          <div className="fallbacks">
            <h3>Message your contacts yourself</h3>
            <ul className="contact-list">
              {contacts.map((c) => (
                <li key={c.id}>
                  <strong>{c.name}</strong>
                  <SendByPhone contact={c} text={fallbackText} />
                </li>
              ))}
            </ul>
          </div>
        )}

        <AlsoCall />

        {canCancel
          ? <button className="btn-light btn-block sos-cancel" onClick={onClose} autoFocus>Cancel</button>
          : <button className="btn-block" onClick={onClose} autoFocus>Close</button>}
      </div>
    </div>
  );
}

export default SosButton;
