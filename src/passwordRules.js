// The password rules, shown to the user as a live checklist.
// IMPORTANT: keep these in step with the backend rule in
// safelink-limpopo/.../validation/PasswordRules.java (the backend is the one that really enforces it).
export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'An uppercase letter (A to Z)', test: (p) => /[A-Z]/.test(p) },
  { label: 'A lowercase letter (a to z)', test: (p) => /[a-z]/.test(p) },
  { label: 'A number (0 to 9)', test: (p) => /[0-9]/.test(p) },
  // "special" = anything that is not a letter, a number or a space
  { label: 'A special character, such as ! @ # $ %', test: (p) => /[^A-Za-z0-9\s]/.test(p) },
];

// The backend refuses passwords longer than 72 bytes (a limit of the BCrypt hashing method).
export const PASSWORD_MAX_LENGTH = 72;
