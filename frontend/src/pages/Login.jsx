import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('tvk_admin_token');
    if (token) {
      navigate('/admin');
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please fill in both fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/auth/login', { username, password });
      if (res.data.success && res.data.token) {
        localStorage.setItem('tvk_admin_token', res.data.token);
        localStorage.setItem('tvk_admin_user', res.data.username);
        navigate('/admin');
      } else {
        setError('Invalid username or password.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication server connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="admin-login-page" 
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '80vh', 
        backgroundColor: 'var(--bg-body)',
        padding: '2rem 1.5rem'
      }}
    >
      <div 
        className="login-card" 
        style={{ 
          background: 'var(--bg-card)', 
          padding: '2.5rem', 
          borderRadius: '8px', 
          boxShadow: 'var(--shadow-md)', 
          width: '100%', 
          maxWidth: '400px',
          border: '1px solid var(--border-color)'
        }}
      >
        <div style={{ textDisplay: 'center', textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/images/tvklogo.png" alt="TVK Logo" style={{ height: '70px', objectFit: 'contain', marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: 'var(--text-dark)' }}>TVK Admin Portal</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>Sign in to manage news, timelines, and petitions</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Username</label>
            <input 
              type="text" 
              className="form-input" 
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Password</label>
            <input 
              type="password" 
              className="form-input" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          {error && (
            <div 
              style={{ 
                color: '#7A0C1A', 
                backgroundColor: '#FDF2F4', 
                border: '1px solid #7A0C1A', 
                padding: '0.75rem', 
                borderRadius: '4px', 
                fontSize: '0.8rem', 
                fontWeight: 600 
              }}
            >
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-success" 
            disabled={loading}
            style={{ 
              backgroundColor: 'var(--primary)', 
              color: 'white', 
              border: 'none', 
              padding: '0.75rem', 
              borderRadius: '4px', 
              fontWeight: 700, 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '0.95rem',
              marginTop: '0.5rem'
            }}
          >
            {loading ? (
              'Authenticating...'
            ) : (
              <><i className="fas fa-sign-in-alt"></i> Login</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
