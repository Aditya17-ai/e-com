import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8081/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) throw new Error('Invalid username/password');
      const data = await res.json();
      localStorage.setItem('token', data.token);
      navigate('/items');
    } catch (err: unknown) {
      const error = err as Error;
      window.alert(error.message || 'Login error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.12)', background: '#fff', borderRadius: '16px', padding: '32px 24px', maxWidth: '400px', margin: '40px auto', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '80vh' }}>
      <h2 style={{ color: '#f76b1c', marginBottom: 24 }}>Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p style={{ marginTop: '1em', fontSize: '15px' }}>
        New user? <a href="/signup" style={{ color: '#f76b1c', fontWeight: 'bold', textDecoration: 'none' }}>Sign up here</a>
      </p>
    </div>
  );
};

export default Login;
