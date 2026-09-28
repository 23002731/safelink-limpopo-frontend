import { useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';
import Field from './Field';
import { readApiError } from './apiErrors';

// Step 1 of resetting a password: the user types their email address.
// The backend always gives the same answer, so we just show it.
function ForgotPassword({ switchToLogin }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
    } catch (err) {
      const problem = readApiError(err);
      setError(problem.message);
      setFieldErrors(problem.fields);
    }
  };

  return (
    <AuthPage title="Forgot your password?" compact>
      {message ? (
        <p className="success" role="status">{message}</p>
      ) : (
        <>
          <p>Type your email address. We will send you a link to choose a new password. The link works for 30 minutes.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit}>
            <Field id="forgot-email" label="Email address" type="email" autoComplete="email"
              value={email} error={fieldErrors.email}
              onChange={e => { setEmail(e.target.value); setFieldErrors({}); }} />
            <button type="submit" className="btn-block">Send reset link</button>
          </form>
        </>
      )}
      <p style={{ marginTop: 12, marginBottom: 0 }}>
        <button type="button" className="link-button" onClick={switchToLogin}>Back to log in</button>
      </p>
    </AuthPage>
  );
}

export default ForgotPassword;
