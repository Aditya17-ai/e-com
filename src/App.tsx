import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:8080';

type Item = { id: number; name: string; price: number };

const Screen = {
  Login: 'Login',
  Signup: 'Signup',
  Items: 'Items',
} as const;
type ScreenType = typeof Screen[keyof typeof Screen];

function App() {
  const [screen, setScreen] = useState<ScreenType>(Screen.Login);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [error, setError] = useState<string | null>(null);

  // Fetch items after login
  useEffect(() => {
    if (screen === Screen.Items && token) {
      setLoading(true);
      fetch(`${API_URL}/items`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(setItems)
        .catch(() => setError('Failed to fetch items'))
        .finally(() => setLoading(false));
    }
  }, [screen, token]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError('Username and password are required');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.token) {
        window.alert('Login successful!');
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setScreen(Screen.Items);
      } else {
        setError('Invalid username/password');
      }
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Signup handler
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError('Username and password are required');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.id) {
        window.alert('Signup successful! Please login.');
        setScreen(Screen.Login);
      } else {
        setError(data.error || 'Signup failed');
      }
    } catch {
      setError('Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setScreen(Screen.Login);
    setUsername('');
    setPassword('');
    setItems([]);
    setError(null);
  };

  // Add item to cart
  const addToCart = async (itemId: number) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/carts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ item_id: itemId })
      });
      const data = await res.json();
      if (res.ok) {
        window.alert('Item added to cart!');
      } else {
        setError(data.error || 'Failed to add item to cart');
      }
    } catch {
      setError('Failed to add item to cart');
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart items
  const fetchCart = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/carts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      window.alert(
        data.length
          ? data.flatMap((cart: any) => cart.Items.map((ci: any) => `cart_id: ${cart.ID}, item_id: ${ci.ItemID}`)).join('\n')
          : 'Cart is empty'
      );
    } catch {
      setError('Failed to fetch cart');
    } finally {
      setLoading(false);
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      window.alert(
        data.length
          ? data.map((order: any) => `Order id: ${order.ID}`).join('\n')
          : 'No orders found'
      );
    } catch {
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  // Checkout handler
  const handleCheckout = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      // Find user's cart
      const resCart = await fetch(`${API_URL}/carts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const carts = await resCart.json();
      const userCart = carts.find((cart: any) => cart.UserID);
      if (!userCart) {
        setError('No cart found');
        return;
      }
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ cart_id: userCart.ID })
      });
      const data = await res.json();
      if (res.ok) {
        window.alert('Order successful');
        setScreen(Screen.Items);
      } else {
        setError(data.error || 'Order failed');
      }
    } catch {
      setError('Order failed');
    } finally {
      setLoading(false);
    }
  };

  // Render screens
  if (screen === Screen.Login) {
    return (
      <div style={{ maxWidth: 400, margin: '100px auto', padding: 24, border: '1px solid #eee', borderRadius: 8 }}>
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
              required
              style={{ width: '100%', padding: 8 }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: 8 }}
            />
          </div>
          {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
          <button type="submit" disabled={loading} style={{ width: '100%', padding: 10 }}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <button onClick={() => setScreen(Screen.Signup)} style={{ marginTop: 16 }}>Sign Up</button>
      </div>
    );
  }

  if (screen === Screen.Signup) {
    return (
      <div style={{ maxWidth: 400, margin: '100px auto', padding: 24, border: '1px solid #eee', borderRadius: 8 }}>
        <h2>Sign Up</h2>
        <form onSubmit={handleSignup}>
          <div style={{ marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
              required
              style={{ width: '100%', padding: 8 }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: 8 }}
            />
          </div>
          {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
          <button type="submit" disabled={loading} style={{ width: '100%', padding: 10 }}>
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>
        </form>
        <button onClick={() => setScreen(Screen.Login)} style={{ marginTop: 16 }}>Back to Login</button>
      </div>
    );
  }

  if (screen === Screen.Items) {
    return (
      <div style={{ maxWidth: 600, margin: '40px auto', padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <button onClick={handleCheckout}>Checkout</button>
          <button onClick={fetchCart}>Cart</button>
          <button onClick={fetchOrders}>Order History</button>
          <button onClick={handleLogout}>Logout</button>
        </div>
        <h2>Items</h2>
        {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
        {loading ? (
          <div style={{ margin: '24px 0' }}>Loading...</div>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map(item => (
              <li key={item.id} style={{ marginBottom: 16, border: '1px solid #eee', borderRadius: 8, padding: 16 }}>
                <div><b>{item.name}</b></div>
                <div>Price: ${item.price}</div>
                <button onClick={() => addToCart(item.id)} disabled={loading}>Add to Cart</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return null;
}

export default App;
