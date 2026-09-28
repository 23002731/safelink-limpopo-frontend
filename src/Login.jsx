import { useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';

function Login({ onLogin, switchToRegister }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('role', res.data.role);
      onLogin(res.data);
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <AuthPage title="Log in">
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="login-username">Username</label>
          <input id="login-username" autoComplete="username" value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>
        <button type="submit" className="btn-block">Log in</button>
      </form>
      <p style={{ marginTop: 12, marginBottom: 0 }}>
        No account yet?
        <button type="button" className="link-button" onClick={switchToRegister}>Register here</button>
      </p>
    </AuthPage>
  );
}

export default Login;
