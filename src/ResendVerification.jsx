import { useState } from 'react';
import api from './api';
import Field from './Field';
import { readApiError } from './apiErrors';

// "Did not get the email?" - asks the backend to send a new verification link.
// The backend always gives the same answer, so this never reveals whether an email is registered.
function ResendVerification({ initialEmail = '' }) {
  const [email, setEmail] = useState(initialEmail);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setFieldError('');
    try {
      const res = await api.post('/auth/resend-verification', { email });
      setMessage(res.data.message);
    } catch (err) {
      const problem = readApiError(err);
      setFieldError(problem.fields.email || '');
      setError(problem.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="side-form">
      <h3>Did not get the email?</h3>
      <Field id="resend-email" label="Your email address" type="email" autoComplete="email"
        value={email} onChange={(e) => setEmail(e.target.value)} error={fieldError} />
      {error && <p className="error" role="alert">{error}</p>}
      {message && <p className="success" role="status">{message}</p>}
      <button type="submit" className="btn-light btn-block">Send a new link</button>
    </form>
  );
}

export default ResendVerification;
