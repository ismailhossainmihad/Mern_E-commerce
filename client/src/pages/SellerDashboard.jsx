import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const SellerDashboard = () => {
  const { user } = useSelector((s) => s.auth);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: '',
    image: '',
    brand: '',
    category: '',
    description: '',
    price: '',
    countInStock: '',
  });
  // Track uploading state when sending image to the server
  const [uploading, setUploading] = useState(false);
  const [priceUpdates, setPriceUpdates] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const config = { headers: { Authorization: 'Bearer ' + user.token } };
        const { data } = await axios.get('/api/products/my', config);
        setProducts(data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      }
    };
    if (user && user.role === 'seller') fetchProducts();
  }, [user]);

  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'seller') return <Navigate to="/" />;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const createHandler = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const config = { headers: { Authorization: 'Bearer ' + user.token } };
      const payload = {
        ...form,
        price: Number(form.price),
        countInStock: Number(form.countInStock),
      };
      await axios.post('/api/products', payload, config);
      setMessage('Product submitted for approval');
      setForm({
        name: '',
        image: '',
        brand: '',
        category: '',
        description: '',
        price: '',
        countInStock: '',
      });
      // refresh list
      const { data } = await axios.get('/api/products/my', config);
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  /**
   * Handle file input change for product image uploads. Uses FormData to
   * send a multipart/form-data request to the backend. On success the
   * returned path is stored in the form state. While uploading the
   * `uploading` flag is set to true to allow showing a loading state.
   */
  const uploadFileHandler = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      setUploading(true);
      const config = {
        headers: {
          Authorization: 'Bearer ' + user.token,
          'Content-Type': 'multipart/form-data',
        },
      };
      const { data } = await axios.post('/api/upload', formData, config);
      // Prefer the absolute URL if provided (data.url), otherwise fall back to the
      // relative path (data.path). Storing the full URL ensures the image
      // always loads without relying on the Vite proxy configuration.
      const img = data.url || data.path;
      setForm((prev) => ({ ...prev, image: img }));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message);
    } finally {
      setUploading(false);
    }
  };

  const handlePriceChangeInput = (id, value) => {
    setPriceUpdates((prev) => ({ ...prev, [id]: value }));
  };

  const requestPriceChange = async (id) => {
    const newPrice = priceUpdates[id];
    if (!newPrice) return;
    try {
      const config = { headers: { Authorization: 'Bearer ' + user.token } };
      await axios.put(
        `/api/products/${id}/request-price`,
        { newPrice },
        config
      );
      // refresh list
      const { data } = await axios.get('/api/products/my', config);
      setProducts(data);
      setPriceUpdates((prev) => ({ ...prev, [id]: '' }));
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Seller Dashboard</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      {message && <p className="text-green-500 mb-2">{message}</p>}
      {/* Create product form */}
      <form
        onSubmit={createHandler}
        className="space-y-2 bg-white p-4 shadow rounded mb-6"
      >
        <h3 className="text-lg font-bold">Create New Product</h3>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Name"
          className="border p-2 w-full"
          required
        />
        {/* File upload input for images */}
        <div className="flex flex-col space-y-2">
          <input
            type="file"
            accept="image/*"
            onChange={uploadFileHandler}
            className="border p-2 w-full"
          />
          {uploading && <span className="text-sm text-gray-500">Uploading...</span>}
          {form.image && (
            <span className="text-sm text-green-600">Image uploaded</span>
          )}
        </div>
        {/* Fallback input for direct image URLs or uploaded path */}
        <input
          name="image"
          value={form.image}
          onChange={handleChange}
          placeholder="Image URL or uploaded path"
          className="border p-2 w-full"
          required
        />
        <input
          name="brand"
          value={form.brand}
          onChange={handleChange}
          placeholder="Brand"
          className="border p-2 w-full"
          required
        />
        <input
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Category"
          className="border p-2 w-full"
          required
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="border p-2 w-full"
          required
        />
        <input
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          placeholder="Price"
          className="border p-2 w-full"
          required
        />
        <input
          name="countInStock"
          type="number"
          value={form.countInStock}
          onChange={handleChange}
          placeholder="Stock Quantity"
          className="border p-2 w-full"
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Create
        </button>
      </form>
      {/* List products */}
      <h3 className="text-xl font-bold mb-2">My Products</h3>
      <div className="space-y-4">
        {products.map((prod) => (
          <div key={prod._id} className="bg-white p-4 shadow rounded">
            {/* Display the product image if available; fallback to a placeholder */}
            <img
              src={prod.image && prod.image.trim() !== '' ? prod.image : 'https://via.placeholder.com/200x150?text=No+Image'}
              alt={prod.name}
              className="h-32 w-full object-cover mb-2 rounded"
            />
            <p>
              <strong>{prod.name}</strong> ({prod.status})
            </p>
            {/* Show price in Bangladeshi Taka */}
            <p>Price: ৳{prod.price.toFixed(2)}</p>
            {prod.pendingPrice && (
              // If there's a requested price change, show the pending price in Taka
              <p>Pending Price: ৳{prod.pendingPrice.toFixed(2)}</p>
            )}
            <p>Brand: {prod.brand}</p>
            <p>Category: {prod.category}</p>
            <p>Description: {prod.description}</p>
            <p>Stock: {prod.countInStock}</p>
            {prod.status !== 'pending' && (
              <div className="mt-2">
                <input
                  type="number"
                  placeholder="New Price"
                  min="1"
                  step="0.01"
                  value={priceUpdates[prod._id] || ''}
                  onChange={(e) =>
                    handlePriceChangeInput(prod._id, e.target.value)
                  }
                  className="border p-1 mr-2"
                />
                <button
                  onClick={() => requestPriceChange(prod._id)}
                  className="bg-yellow-500 text-white px-2 py-1 rounded"
                >
                  Request Price Change
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SellerDashboard;