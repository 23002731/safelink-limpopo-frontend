import { smsLink, whatsappLink } from './sosMessage';

// The free fallbacks for ONE contact: two buttons that open the user's own SMS or WhatsApp
// with the message already typed. (Sending SMS automatically would need a paid gateway.)
function SendByPhone({ contact, text }) {
  return (
    <div className="send-buttons">
      <a className="btn btn-light" href={smsLink(contact.phone, text)}>
        Send by SMS<span className="sr-only"> to {contact.name}</span>
      </a>
      <a className="btn btn-light" href={whatsappLink(contact.phone, text)} target="_blank" rel="noopener noreferrer">
        Send by WhatsApp<span className="sr-only"> to {contact.name}</span>
      </a>
    </div>
  );
}

export default SendByPhone;
