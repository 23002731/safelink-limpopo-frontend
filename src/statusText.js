// Plain-language names for the statuses and types the backend sends.
// A status is always shown as WORDS (never only a colour).

export const INCIDENT_STATUS_TEXT = {
  PENDING: 'Waiting for review',
  VERIFIED: 'Verified',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
  REJECTED: 'Not accepted',
};

// The backend already sends FOUND_DECEASED as CLOSED. The line below is only a safety net:
// the public never sees "deceased", only "Case closed".
export const MISSING_STATUS_TEXT = {
  MISSING: 'Missing',
  FOUND_SAFE: 'Found safe',
  FOUND_DECEASED: 'Case closed',
  CLOSED: 'Case closed',
};

export const INCIDENT_TYPE_TEXT = {
  CRIME: 'Crime',
  MISSING_PERSON: 'Missing person',
  SUSPICIOUS_ACTIVITY: 'Suspicious activity',
  ACCIDENT: 'Accident',
  EMERGENCY: 'Emergency',
  OTHER: 'Other',
};

// Moderators and administrators may change outcomes (the server checks this too)
export const canModerate = (user) => user?.role === 'MODERATOR' || user?.role === 'ADMIN';

// Date and time as text, for example "28/09/2026, 16:14"
export const showDate = (text) => (text ? new Date(text).toLocaleString('en-ZA') : '');

// A case was "just saved" if the report page handed it to us in the last 15 seconds.
// (After that a page refresh does not show "Report saved" again.)
export function justSaved(location, key) {
  const state = location.state;
  return state?.[key] && Date.now() - state.at < 15000 ? state[key] : null;
}

// Roles, as shown to an administrator
export const ROLE_TEXT = {
  COMMUNITY_MEMBER: 'Community member',
  MODERATOR: 'Moderator',
  ADMIN: 'Administrator',
};

// The audit log actions in plain words
export const AUDIT_ACTION_TEXT = {
  STATUS_CHANGED: 'Status changed',
  OUTCOME_SET: 'Outcome set',
  ASSIGNED: 'Incident assigned',
  ROLE_CHANGED: 'Role changed',
  USER_DEACTIVATED: 'Account deactivated',
  USER_REACTIVATED: 'Account reactivated',
  SOS_SENT: 'SOS sent',
};

export const isAdmin = (user) => user?.role === 'ADMIN';
