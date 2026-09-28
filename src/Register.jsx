import { useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';
import Field from './Field';
import PasswordChecklist from './PasswordChecklist';
import ResendVerification from './ResendVerification';
import { readApiError } from './apiErrors';
import { PASSWORD_MAX_LENGTH } from './passwordRules';

function Register({ switchToLogin }) {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  // After a successful registration we show "check your email" instead of the form
  const [doneMessage, setDoneMessage] = useState('');

  // Update one field, and remove that field's old error message (the user is fixing it)
  const edit = (name, value) => {
    setForm({ ...form, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      // The backend no longer logs the user in: they must verify their email first
      const res = await api.post('/auth/register', form);
      setDoneMessage(res.data.message);
    } catch (err) {
      const problem = readApiError(err);
      setError(problem.message);
      setFieldErrors(problem.fields);   // each message is shown next to its own field
    }
  };

  if (doneMessage) {
    return (
      <AuthPage title="Almost done" compact>
        <p className="success" role="status">{doneMessage}</p>
        <p>We sent a link to <strong>{form.email}</strong>. Open it to finish creating your account. The link works for 24 hours.</p>
        <ResendVerification initialEmail={form.email} />
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          <button type="button" className="link-button" onClick={switchToLogin}>Back to log in</button>
        </p>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Register">
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <Field id="reg-username" label="Username" hint="3 to 50 characters" autoComplete="username"
          value={form.username} error={fieldErrors.username}
          onChange={e => edit('username', e.target.value)} />
        <Field id="reg-email" label="Email address" type="email" autoComplete="email"
          value={form.email} error={fieldErrors.email}
          onChange={e => edit('email', e.target.value)} />
        <Field id="reg-password" label="Password" type="password" autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          value={form.password} error={fieldErrors.password}
          onChange={e => edit('password', e.target.value)}>
          <PasswordChecklist password={form.password} />
        </Field>
        <button type="submit" className="btn-block">Register</button>
      </form>
      <p style={{ marginTop: 12, marginBottom: 0 }}>
        Already have an account?
        <button type="button" className="link-button" onClick={switchToLogin}>Log in here</button>
      </p>
    </AuthPage>
  );
}

export default Register;
