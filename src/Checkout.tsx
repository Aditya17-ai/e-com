import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Checkout: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.alert('Please login first');
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8081/orders', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Checkout failed');
      window.alert('Order placed successfully!');
      navigate('/orders');
    } catch (err: unknown) {
      const error = err as Error;
      window.alert(error.message || 'Checkout error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2>Checkout</h2>
      <button onClick={handleCheckout} disabled={loading}>
        {loading ? 'Processing...' : 'Place Order'}
      </button>
    </div>
  );
};

export default Checkout;
