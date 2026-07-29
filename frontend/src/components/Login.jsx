import React, { useState } from 'react';
import { Lock, User, LogIn, PlusCircle } from 'lucide-react';

export default function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });

      const data = await response.json();
      setLoading(false);

      if (!response.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }

      if (isRegistering) {
        setSuccess('Account created successfully! You can now log in.');
        setIsRegistering(false);
        setPassword('');
        setConfirmPassword('');
      } else {
        // Log in user (data is { id, username })
        onLogin(data);
      }
    } catch (err) {
      setLoading(false);
      setError('Failed to connect to the backend server. Make sure the server is running.');
      console.error(err);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <LogIn size={32} />
          </div>
          <h2 className="auth-title">
            {isRegistering ? 'Create Account' : 'Partner Portal'}
          </h2>
          <p className="auth-subtitle">
            {isRegistering 
              ? 'Register a new account on MongoDB Atlas cloud database'
              : 'Sign in to access your dashboard and rates comparison'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <div className="input-container">
              <User size={18} className="input-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-container">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                className="form-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          {isRegistering && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-container">
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  className="form-input"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
          {success && <div style={{ color: 'var(--success)', fontSize: '0.85rem', marginTop: '0.5rem' }}>{success}</div>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Processing...' : isRegistering ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          {isRegistering ? (
            <>
              Already have an account?{' '}
              <span className="auth-link" onClick={() => { setIsRegistering(false); setError(''); }}>
                Sign In
              </span>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <span className="auth-link" onClick={() => { setIsRegistering(true); setError(''); }}>
                Register here
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
