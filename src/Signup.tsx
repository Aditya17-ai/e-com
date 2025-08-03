import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Signup: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8081/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) throw new Error('Signup failed');
      window.alert('Signup successful! Please login.');
      navigate('/login');
    } catch (err: unknown) {
      const error = err as Error;
      window.alert(error.message || 'Signup error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.12)', background: '#fff', borderRadius: '16px', padding: '32px 24px', maxWidth: '400px', margin: '40px auto', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '80vh' }}>
      <h2 style={{ color: '#f76b1c', marginBottom: 24 }}>Sign Up</h2>
      <form onSubmit={handleSignup}>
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
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>
      </form>
      <p style={{ marginTop: '1em', fontSize: '15px' }}>
        Already have an account? <a href="/" style={{ color: '#f76b1c', fontWeight: 'bold', textDecoration: 'none' }}>Login</a>
      </p>
    </div>
  );
};

export default Signup;
