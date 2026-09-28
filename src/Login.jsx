import { useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';
import Field from './Field';
import ResendVerification from './ResendVerification';
import { readApiError } from './apiErrors';

function Login({ onLogin, switchToRegister, switchToForgot }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [needsVerification, setNeedsVerification] = useState(false);

  // Update one field, and remove that field's old error message (the user is fixing it)
  const edit = (name, value) => {
    setForm({ ...form, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setNeedsVerification(false);
    try {
      const res = await api.post('/auth/login', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('role', res.data.role);
      onLogin(res.data);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Wrong username or password');
      } else if (status === 403 && err.response.data?.code === 'EMAIL_NOT_VERIFIED') {
        // Right password, but the email link has not been clicked yet
        setError(err.response.data.error);
        setNeedsVerification(true);
      } else {
        // Covers "server not reachable" and field errors such as {"username": "..."}
        const problem = readApiError(err);
        setError(problem.message);
        setFieldErrors(problem.fields);
      }
    }
  };

  return (
    <AuthPage title="Log in">
      {error && <p className="error" role="alert">{error}</p>}
      {/* Right password but email not verified: offer a new link straight away */}
      {needsVerification && <ResendVerification />}
      <form onSubmit={handleSubmit}>
        <Field id="login-username" label="Username" autoComplete="username"
          value={form.username} error={fieldErrors.username}
          onChange={e => edit('username', e.target.value)} />
        <Field id="login-password" label="Password" type="password" autoComplete="current-password"
          value={form.password} error={fieldErrors.password}
          onChange={e => edit('password', e.target.value)} />
        <button type="submit" className="btn-block">Log in</button>
      </form>

      <p style={{ marginTop: 12, marginBottom: 0 }}>
        <button type="button" className="link-button" onClick={switchToForgot}>Forgot password?</button>
      </p>
      <p style={{ marginBottom: 0 }}>
        No account yet?
        <button type="button" className="link-button" onClick={switchToRegister}>Register here</button>
      </p>

    </AuthPage>
  );
}

export default Login;
