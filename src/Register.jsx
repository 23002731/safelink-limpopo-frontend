import { useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';

function Register({ onRegister, switchToLogin }) {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('role', res.data.role);
      onRegister(res.data);
    } catch (err) {
      setError('Registration failed. Username/email may already be taken, or password too short (min 8 chars).');
    }
  };

  return (
    <AuthPage title="Register">
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="reg-username">Username</label>
          <span className="hint">3 to 50 characters</span>
          <input id="reg-username" autoComplete="username" value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="reg-email">Email address</label>
          <input id="reg-email" type="email" autoComplete="email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="reg-password">Password</label>
          <span className="hint">At least 8 characters</span>
          <input id="reg-password" type="password" autoComplete="new-password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>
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
