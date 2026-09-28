import { telLink } from './emergencyNumbers';

// "Also call 10111 or 112" - shown on EVERY SOS screen. SafeLink only emails trusted contacts,
// so the person must always be reminded that the police and ambulance are a phone call away.
function AlsoCall() {
  return (
    <p className="also-call">
      Also call <a href={telLink('10111')}>10111</a> or <a href={telLink('112')}>112</a>
    </p>
  );
}

export default AlsoCall;
