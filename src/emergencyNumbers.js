// The ONLY place phone numbers are written down.
// The footer and the Safety Hub both read from here, so they can never disagree.

// Turns "0800 428 428" into "tel:0800428428" so a tap on a phone starts the call.
export const telLink = (number) => `tel:${number.replace(/\s/g, '')}`;

// Shown in the footer on every page.
export const FOOTER_NUMBERS = [
  { name: 'Police', number: '10111' },
  { name: 'Emergency', number: '112' },
  { name: 'Ambulance', number: '10177' },
  { name: 'GBV Command Centre', number: '0800 428 428' },
];

// Safety Hub: the two most urgent numbers (big red buttons).
export const URGENT_NUMBERS = [
  { name: 'Police', number: '10111', note: 'Police emergency' },
  { name: 'Emergency (any cellphone)', number: '112', note: 'Works from any cellphone' },
];

// Safety Hub: other emergency and crime numbers.
export const OTHER_EMERGENCY_NUMBERS = [
  { name: 'Ambulance', number: '10177', note: 'Medical emergency' },
  { name: 'SAPS Crime Stop', number: '08600 10111', note: 'Report a crime' },
];

// Safety Hub: help and support numbers (purple section).
export const GBV_NUMBERS = [
  { name: 'GBV Command Centre', number: '0800 428 428', note: 'Help for anyone affected by gender-based violence' },
  { name: 'Stop Gender Violence Helpline', number: '0800 150 150', note: 'Talk to someone who will listen' },
  { name: 'Childline', number: '0800 055 555', note: 'Help for children' },
  { name: 'National Counselling Line', number: '0861 322 322', note: 'Talk to a counsellor' },
  { name: 'Legal Aid', number: '0800 110 110', note: 'Legal advice' },
  { name: 'Human Trafficking Hotline', number: '0800 222 777', note: 'Report human trafficking' },
];
