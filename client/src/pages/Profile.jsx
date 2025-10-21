import { useState, useEffect } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '../slices/authSlice.js';
import { Navigate } from 'react-router-dom';

const Profile = () => {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    avatar: '',
    shopName: '',
    shopAddress: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        avatar: user.avatar || '',
        shopName: user.shopName || '',
        shopAddress: user.shopAddress || '',
        password: '',
      });
    }
  }, [user]);

  if (!user) return <Navigate to="/login" />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    try {
      const config = {
        headers: { Authorization: 'Bearer ' + user.token },
      };
      const { data } = await axios.put('/api/auth/profile', form, config);
      dispatch(setUser(data));
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="container mx-auto max-w-md p-4">
      <h2 className="text-2xl font-bold mb-4">My Profile</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      {success && <p className="text-green-500 mb-2">Profile updated</p>}
      <form onSubmit={submitHandler} className="space-y-4">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Name"
          className="border w-full p-2"
          required
        />
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email"
          className="border w-full p-2"
          required
        />
        <input
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Phone"
          className="border w-full p-2"
        />
        <input
          name="address"
          value={form.address}
          onChange={handleChange}
          placeholder="Address"
          className="border w-full p-2"
        />
        <input
          name="avatar"
          value={form.avatar}
          onChange={handleChange}
          placeholder="Avatar URL"
          className="border w-full p-2"
        />
        {user.role === 'seller' && (
          <>
            <input
              name="shopName"
              value={form.shopName}
              onChange={handleChange}
              placeholder="Shop Name"
              className="border w-full p-2"
              required
            />
            <input
              name="shopAddress"
              value={form.shopAddress}
              onChange={handleChange}
              placeholder="Shop Address"
              className="border w-full p-2"
              required
            />
          </>
        )}
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="New Password (leave blank to keep)"
          className="border w-full p-2"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded w-full"
        >
          Update
        </button>
      </form>
    </div>
  );
};

export default Profile;