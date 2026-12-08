import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function LoginPage() {
  const { login, token, role } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  if (token && role === 'agent') return <Navigate to="/agent" replace />;
  if (token && role === 'customer') return <Navigate to="/my-parcels" replace />;
  if (token) return <p role="status">This role has no dashboard. Sign out to use another account.</p>;

  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      login(data.customer, data.token);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-intro">
        <h1>Sign in to SwiftParcel</h1>
        <p>Book a delivery and track its progress from your dashboard.</p>
      </div>
      <form className="card fields" onSubmit={submit}>
        <label>Email address<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label>
        {error && <p className="notice error" role="alert">{error}</p>}
        <button className="button" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>
  );
}
