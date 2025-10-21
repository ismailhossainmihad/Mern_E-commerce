import { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user } = useSelector((s) => s.auth);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    image: '',
    brand: '',
    category: '',
    description: '',
    price: '',
    countInStock: '',
  });
  // Track uploading state for image uploads
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const config = { headers: { Authorization: 'Bearer ' + user.token } };
        const { data } = await axios.get('/api/products/admin', config);
        // Backend may return either an array of products or an object
        // containing { products, page, pages }. Normalize to an array.
        const list = Array.isArray(data) ? data : data.products;
        setProducts(list);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      }
    };
    if (user && user.role === 'admin') fetchProducts();
  }, [user]);

  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'admin') return <Navigate to="/" />;

  const refreshProducts = async () => {
    const config = { headers: { Authorization: 'Bearer ' + user.token } };
    const { data } = await axios.get('/api/products/admin', config);
    const list = Array.isArray(data) ? data : data.products;
    setProducts(list);
  };

  const approve = async (id) => {
    try {
      const config = { headers: { Authorization: 'Bearer ' + user.token } };
      await axios.put(`/api/products/${id}/approve`, {}, config);
      refreshProducts();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const reject = async (id) => {
    try {
      const config = { headers: { Authorization: 'Bearer ' + user.token } };
      await axios.put(`/api/products/${id}/reject`, {}, config);
      refreshProducts();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const approvePrice = async (id) => {
    try {
      const config = { headers: { Authorization: 'Bearer ' + user.token } };
      await axios.put(`/api/products/${id}/price-approve`, {}, config);
      refreshProducts();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const createCompanyProduct = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const config = { headers: { Authorization: 'Bearer ' + user.token } };
      const payload = {
        ...form,
        price: Number(form.price),
        countInStock: Number(form.countInStock),
      };
      await axios.post('/api/products/company', payload, config);
      setMessage('Company product created');
      setForm({
        name: '',
        image: '',
        brand: '',
        category: '',
        description: '',
        price: '',
        countInStock: '',
      });
      refreshProducts();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  /**
   * Upload handler for company product images. Sends the selected file to the
   * backend upload endpoint and stores the returned path in state.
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
      const img = data.url || data.path;
      setForm((prev) => ({ ...prev, image: img }));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message);
    } finally {
      setUploading(false);
    }
  };

  const pendingProducts = products.filter(
    (p) => p.status === 'pending' && p.pendingPrice === undefined
  );
  const priceRequests = products.filter((p) => p.pendingPrice !== undefined);

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      {message && <p className="text-green-500 mb-2">{message}</p>}
      {/* Section for pending products */}
      <div className="mb-6">
        <h3 className="text-xl font-bold mb-2">Pending Product Approvals</h3>
        {pendingProducts.length === 0 ? (
          <p>No pending products.</p>
        ) : (
          pendingProducts.map((p) => (
            <div key={p._id} className="bg-white p-4 shadow rounded mb-2">
              {/* Show thumbnail for each pending product. If no image exists,
                 fall back to a placeholder. */}
              <img
                src={p.image && p.image.trim() !== '' ? p.image : 'https://via.placeholder.com/200x150?text=No+Image'}
                alt={p.name}
                className="h-24 w-full object-cover mb-2 rounded"
              />
              <p>
                <strong>{p.name}</strong>
              </p>
              <p>
                Seller: {p.seller ? p.seller.shopName || p.seller.name : 'Company'}
              </p>
              {/* Display price in Taka rather than dollars */}
              <p>Price: ৳{p.price.toFixed(2)}</p>
              <p>Brand: {p.brand}</p>
              <p>Category: {p.category}</p>
              <p>Status: {p.status}</p>
              <div className="mt-2 space-x-2">
                <button
                  onClick={() => approve(p._id)}
                  className="bg-green-500 text-white px-2 py-1 rounded"
                >
                  Approve
                </button>
                <button
                  onClick={() => reject(p._id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {/* Section for price requests */}
      <div className="mb-6">
        <h3 className="text-xl font-bold mb-2">Pending Price Change Requests</h3>
        {priceRequests.length === 0 ? (
          <p>No pending price requests.</p>
        ) : (
          priceRequests.map((p) => (
            <div key={p._id} className="bg-white p-4 shadow rounded mb-2">
              {/* Thumbnail for price change requests */}
              <img
                src={p.image && p.image.trim() !== '' ? p.image : 'https://via.placeholder.com/200x150?text=No+Image'}
                alt={p.name}
                className="h-24 w-full object-cover mb-2 rounded"
              />
              <p>
                <strong>{p.name}</strong>
              </p>
              <p>
                Seller: {p.seller ? p.seller.shopName || p.seller.name : 'Company'}
              </p>
              {/* Current and requested prices shown in Bangladeshi Taka */}
              <p>Current Price: ৳{p.price.toFixed(2)}</p>
              <p>
                Requested Price: ৳{p.pendingPrice?.toFixed(2)}
              </p>
              <div className="mt-2 space-x-2">
                <button
                  onClick={() => approvePrice(p._id)}
                  className="bg-blue-500 text-white px-2 py-1 rounded"
                >
                  Approve Price
                </button>
                <button
                  onClick={() => reject(p._id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {/* Section for creating company product */}
      <div className="mb-6 bg-white p-4 shadow rounded">
        <h3 className="text-xl font-bold mb-2">Create Company Product</h3>
        <form onSubmit={createCompanyProduct} className="space-y-2">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
            className="border p-2 w-full"
            required
          />
          {/* Image upload input */}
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
            className="bg-purple-600 text-white px-4 py-2 rounded"
          >
            Create
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboard;