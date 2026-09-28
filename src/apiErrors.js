// Turns a failed request (an axios error) into text the pages can show.
//   message = a general message for the top of the form
//   fields  = messages for single fields, for example { password: '...' }
//             (the backend answers a 400 with JSON like {"password": "..."})

export const SERVER_UNREACHABLE = 'Could not reach the server. Is the backend running?';

export function readApiError(err) {
  // No response at all = the server could not be reached
  if (!err.response) {
    return { message: SERVER_UNREACHABLE, fields: {} };
  }

  const data = err.response.data;

  if (err.response.status === 400 && data && typeof data === 'object') {
    // {"error": "..."} is a general message. Any other text entry is the error of one field.
    const fields = {};
    for (const [name, text] of Object.entries(data)) {
      if (name !== 'error' && typeof text === 'string') fields[name] = text;
    }
    return { message: data.error || '', fields };
  }

  if (data && typeof data.error === 'string') {
    return { message: data.error, fields: {} };
  }
  return { message: 'Something went wrong. Please try again.', fields: {} };
}
