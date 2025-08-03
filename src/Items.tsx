import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Item {
  ID: number;
  Name: string;
  Price: number;
}

const Items: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  // ...existing code...
  const navigate = useNavigate();

  const fetchItems = () => {
    setLoading(true);
    fetch('http://localhost:8081/items')
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(() => window.alert('Failed to fetch items'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleAddToCart = async (itemId: number) => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.alert('Please login first');
      navigate('/');
      return;
    }
    try {
      const res = await fetch('http://localhost:8081/carts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ item_id: itemId, quantity: 1 })
      });
      if (!res.ok) throw new Error('Add to cart failed');
      window.alert('Item added to cart!');
    } catch (err: unknown) {
      const error = err as Error;
      window.alert(error.message || 'Error adding to cart');
    }
  };

  const handleShowCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.alert('Please login first');
      navigate('/');
      return;
    }
    try {
      const res = await fetch('http://localhost:8081/carts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch cart');
      const data = await res.json();
      if ((data as Array<{ID: number, ItemID: number}>).length === 0) {
        window.alert('Cart is empty.');
      } else {
        window.alert('Cart Items:\n' + (data as Array<{ID: number, ItemID: number}>).map(item => `cart_id: ${item.ID}, item_id: ${item.ItemID}`).join('\n'));
      }
    } catch (err: unknown) {
      const error = err as Error;
      window.alert(error.message || 'Error fetching cart');
    }
  };

  const handleShowOrders = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.alert('Please login first');
      navigate('/');
      return;
    }
    try {
      const res = await fetch('http://localhost:8081/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch orders');
      const data = await res.json();
      if ((data as Array<{ID: number}>).length === 0) {
        window.alert('No orders found.');
      } else {
        window.alert('Order IDs:\n' + (data as Array<{ID: number}>).map(order => `Order ID: ${order.ID}`).join('\n'));
      }
    } catch (err: unknown) {
      const error = err as Error;
      window.alert(error.message || 'Error fetching orders');
    }
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.alert('Please login first');
      navigate('/');
      return;
    }
    try {
      const res = await fetch('http://localhost:8081/orders', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Checkout failed');
      window.alert('Order successful!');
      fetchItems();
    } catch (err: unknown) {
      const error = err as Error;
      window.alert(error.message || 'Checkout error');
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button onClick={handleCheckout}>Checkout</button>
        <button onClick={handleShowCart}>Cart</button>
        <button onClick={handleShowOrders}>Order History</button>
      </div>
      <h2>Items</h2>
      {loading ? <p>Loading...</p> : (
        <ul>
          {items.map(item => (
            <li key={item.ID}>
              {item.Name} - ${item.Price}
              <button onClick={() => handleAddToCart(item.ID)}>Add to Cart</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Items;
