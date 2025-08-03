import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface CartItem {
  ID: number;
  ItemID: number;
  Quantity: number;
  Item: { Name: string; Price: number };
}

const Cart: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.alert('Please login first');
      navigate('/login');
      return;
    }
    fetch('http://localhost:8081/carts', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setCart(data))
      .catch(() => window.alert('Failed to fetch cart'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div className="container">
      <h2>Your Cart</h2>
      {loading ? <p>Loading...</p> : cart.length === 0 ? <p>Cart is empty.</p> : (
        <ul>
          {cart.map(item => (
            <li key={item.ID}>
              {item.Item.Name} - ${item.Item.Price} x {item.Quantity}
            </li>
          ))}
        </ul>
      )}
      <button onClick={handleCheckout} disabled={cart.length === 0}>Checkout</button>
    </div>
  );
};

export default Cart;
