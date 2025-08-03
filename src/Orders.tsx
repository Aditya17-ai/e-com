import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Order {
  ID: number;
  CreatedAt: string;
  Items: { Name: string; Price: number; Quantity: number }[];
}

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.alert('Please login first');
      navigate('/login');
      return;
    }
    fetch('http://localhost:8081/orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(() => window.alert('Failed to fetch orders'))
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <div className="container">
      <h2>Order History</h2>
      {loading ? <p>Loading...</p> : orders.length === 0 ? <p>No orders found.</p> : (
        <ul>
          {orders.map(order => (
            <li key={order.ID}>
              <strong>Order #{order.ID}</strong> ({new Date(order.CreatedAt).toLocaleString()})
              <ul>
                {order.Items.map((item, idx) => (
                  <li key={idx}>{item.Name} - ${item.Price} x {item.Quantity}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Orders;
