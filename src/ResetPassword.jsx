import { useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';
import Field from './Field';
import PasswordChecklist from './PasswordChecklist';
import { readApiError } from './apiErrors';
import { PASSWORD_MAX_LENGTH } from './passwordRules';

// Step 2 of resetting a password. The link in the email looks like
//   http://localhost:5173/reset-password?token=...
// so we read the token from the address bar.
function ResetPassword() {
  const token = new URLSearchParams(window.location.search).get('token');

  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword: password });
      setMessage(res.data.message);
    } catch (err) {
      const problem = readApiError(err);
      setError(problem.message);
      setFieldErrors(problem.fields);   // for example {"newPassword": "..."}
    }
  };

  if (!token) {
    return (
      <AuthPage title="Choose a new password" compact>
        <p className="error" role="alert">This page needs the link from your email. Please open the link again, or ask for a new one.</p>
        <a className="btn btn-block" href="/forgot-password">Ask for a new link</a>
      </AuthPage>
    );
  }

  if (message) {
    return (
      <AuthPage title="Password changed" compact>
        <p className="success" role="status">{message}</p>
        <a className="btn btn-block" href="/">Go to log in</a>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Choose a new password" compact>
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <Field id="reset-password" label="New password" type="password" autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          value={password} error={fieldErrors.newPassword}
          onChange={e => { setPassword(e.target.value); setFieldErrors({}); }}>
          <PasswordChecklist password={password} />
        </Field>
        <button type="submit" className="btn-block">Change password</button>
      </form>
      {/* If the link is old or already used, the error above is shown and this lets them start again */}
      {error && <p style={{ marginTop: 12, marginBottom: 0 }}><a href="/forgot-password">Ask for a new link</a></p>}
    </AuthPage>
  );
}

export default ResetPassword;
