// The text and links for the free fallbacks (SMS and WhatsApp), and small helpers for
// map links and phone numbers. Nothing here talks to the server.

// The Google Maps link that goes in every message (same format as the backend email)
export const mapLink = (coords) =>
  `https://www.google.com/maps?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`;

// The SOS text. It only asks the person to get in touch: it never says help is coming.
export function sosText(username, message, coords) {
  let text = `SOS from ${username} on SafeLink Limpopo. I need help, please contact me.`;
  if (message) text += ` ${message}`;
  if (coords) text += ` My location: ${mapLink(coords)}`;
  return text;
}

// The "Share my location" text
export const locationText = (username, coords) =>
  `${username} is sharing their location with you (SafeLink Limpopo): ${mapLink(coords)}`;

// Opens the phone's SMS app with the message already typed. The user taps Send.
export const smsLink = (phone, text) => `sms:${phone}?body=${encodeURIComponent(text)}`;

// Opens WhatsApp with the message already typed. wa.me wants the number without the "+".
export const whatsappLink = (phone, text) =>
  `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

// The backend stores +27821234567. People are used to reading 082 123 4567.
export function displayPhone(phone) {
  const m = /^\+27(\d{2})(\d{3})(\d{4})$/.exec(phone || '');
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : phone;
}

// Turns a failed SOS / share request into a message for the user.
export function sosErrorText(err) {
  const status = err.response?.status;
  if (!err.response) return 'Could not reach the server. Is the backend running?';
  if (status === 401 || status === 403) return 'Your login has expired. Please log out and log in again.';
  return err.response.data?.error || 'Something went wrong. Nobody was emailed.';
}
