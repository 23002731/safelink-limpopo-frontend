import { useEffect } from 'react';
import AwarenessCard from './AwarenessCard';
import SosButton from './SosButton';
import AlsoCall from './AlsoCall';
import {
  URGENT_NUMBERS, OTHER_EMERGENCY_NUMBERS, GBV_NUMBERS, telLink,
} from './emergencyNumbers';
import helpHand from './assets/help-hand.svg';
import together from './assets/together.svg';
import helplinePhone from './assets/helpline-phone.svg';
import ribbon from './assets/ribbon.svg';

// The awareness cards. To use your own photo instead of an illustration,
// import it (see src/assets/photos/README.md) and change the `img` of a card.
const AWARENESS_CARDS = [
  {
    img: ribbon,
    title: 'What is gender-based violence?',
    caption: 'It is harm done to someone because of their gender. It can be physical, emotional, sexual or about money and control. It is never the survivor\'s fault.',
  },
  {
    img: helpHand,
    title: 'You are not alone',
    caption: 'You do not have to face it by yourself. Asking for help is a brave first step, and people are ready to listen.',
  },
  {
    img: together,
    title: 'Stand together',
    caption: 'If someone tells you they are being hurt, listen without judging. Believe them, ask how you can help, and let them choose what happens next.',
  },
  {
    img: helplinePhone,
    title: 'Call a helpline',
    caption: 'The GBV Command Centre is on 0800 428 428. You can also SMS "Help" to 31531.',
  },
];

const SAFETY_TIPS = [
  'Tell someone you trust where you are going and when you will be back.',
  'Keep your phone charged, and save the emergency numbers in it.',
  'Choose busy, well-lit places. At night, try not to walk alone.',
  'Trust your feelings. If a place or a person feels unsafe, leave.',
  'Keep some money for transport, in case you need to leave quickly.',
  'If you are in danger, get to a safe place and call 10111 or 112.',
];

// One big tap-to-call button. Tapping it on a phone starts the call.
function CallButton({ name, number, note, urgent }) {
  return (
    <a className={urgent ? 'call urgent' : 'call'} href={telLink(number)}>
      <span className="call-name">{name}</span>
      <span className="call-number">{number}</span>
      {note && <span className="call-note">{note}</span>}
    </a>
  );
}

// Full-screen Safety Hub. Works before login (it needs no data from the server).
function SafetyHub({ onClose }) {
  // Pressing the Escape key closes the Safety Hub
  useEffect(() => {
    const closeOnEscape = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div className="hub" role="dialog" aria-modal="true" aria-labelledby="hub-title">
      <div className="hub-header">
        <h2 id="hub-title">Safety Hub</h2>
        <button className="btn-light" onClick={onClose}>Close</button>
      </div>

      <div className="hub-body">
        {/* 0. SOS: emails the user's trusted contacts (needs a login) */}
        <section className="hub-section sos-section" aria-labelledby="sos-title">
          <h2 id="sos-title">Send an SOS to your trusted contacts</h2>
          <p>
            Emails the people you trust, with your location if you allow it. It does <strong>not</strong> call
            the police or an ambulance. Add your contacts under "Trusted contacts" on the map page.
          </p>
          <SosButton variant="inline" />
          <AlsoCall />
        </section>

        {/* 1. Emergency numbers */}
        <section className="hub-section" aria-labelledby="emergency-title">
          <h2 id="emergency-title">In immediate danger? Call now</h2>
          <p className="hub-warning">
            Call 10111 or 112 first. SafeLink does not replace emergency services.
          </p>
          <div className="call-list">
            {URGENT_NUMBERS.map(n => <CallButton key={n.number} urgent {...n} />)}
            {OTHER_EMERGENCY_NUMBERS.map(n => <CallButton key={n.number} {...n} />)}
          </div>
        </section>

        {/* 2. Gender-based violence: awareness cards and help numbers (purple) */}
        <section className="hub-section gbv" aria-labelledby="gbv-title">
          <h2 id="gbv-title">Stop gender-based violence</h2>
          <div className="cards">
            {AWARENESS_CARDS.map(card => <AwarenessCard key={card.title} {...card} />)}
          </div>

          <h3>Help and support</h3>
          <div className="call-list">
            {GBV_NUMBERS.map(n => <CallButton key={n.number} {...n} />)}
          </div>
          <div className="extra-help">
            <p><strong>Cannot call?</strong> For the GBV Command Centre, dial *120*7867# to send a "Please Call Me". Or SMS "Help" to 31531.</p>
          </div>
        </section>

        {/* 3. Personal safety tips */}
        <section className="hub-section" aria-labelledby="tips-title">
          <h2 id="tips-title">Personal safety tips</h2>
          <ul className="tips">
            {SAFETY_TIPS.map(tip => <li key={tip}>{tip}</li>)}
          </ul>
        </section>

        <button className="btn-block" onClick={onClose}>Close Safety Hub</button>
      </div>
    </div>
  );
}

export default SafetyHub;
