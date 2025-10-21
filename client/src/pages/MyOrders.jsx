import { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const MyOrders = () => {
  const { user } = useSelector((s) => s.auth);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const config = { headers: { Authorization: 'Bearer ' + user.token } };
        const { data } = await axios.get('/api/orders/mine', config);
        setOrders(data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      }
    };
    if (user) fetchOrders();
  }, [user]);

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">My Orders</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="bg-white p-4 shadow rounded">
            <p>
              <strong>Order ID:</strong> {order._id}
            </p>
            <p>
              <strong>Date:</strong>{' '}
              {new Date(order.createdAt).toLocaleString()}
            </p>
            <p>
              <strong>Total:</strong> ৳{order.totalPrice.toFixed(2)}
            </p>
            <p>
              <strong>Paid:</strong> {order.isPaid ? 'Yes' : 'No'}
            </p>
            <p>
              <strong>Delivered:</strong> {order.isDelivered ? 'Yes' : 'No'}
            </p>
            <p>
              <strong>Items:</strong>
            </p>
            <ul className="list-disc ml-6">
              {order.orderItems.map((item) => (
                <li key={item.product}>
                  {item.name} (x{item.qty})
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;