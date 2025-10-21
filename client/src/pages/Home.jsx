import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addItem } from '../slices/cartSlice.js';

// Available categories for filtering. Additional categories can be
// added here to match the backend's static categories.
const categories = [
  'All',
  'Electronics',
  'Clothing',
  'Home',
  'Beauty',
  'Accessories',
  'Books',
  'Others',
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('All');
  // Track current page and total pages for pagination. Defaults to 1.
  const [currentPage, setCurrentPage] = useState(1);
  const [pages, setPages] = useState(1);
  const dispatch = useDispatch();

  const fetchProducts = async (page = currentPage) => {
    // Build query string from filters and pagination settings
    let url = '/api/products/search?';
    if (keyword) url += `keyword=${encodeURIComponent(keyword)}&`;
    if (category && category !== 'All') url += `category=${encodeURIComponent(category)}&`;
    url += `page=${page}&limit=8`;
    const { data } = await axios.get(url);
    setProducts(data.products);
    setPages(data.pages);
    setCurrentPage(data.page);
  };

  useEffect(() => {
    fetchProducts(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const searchHandler = (e) => {
    e.preventDefault();
    // Reset to first page when performing a new search or changing filters
    fetchProducts(1);
  };

  const addToCart = (product) => {
    dispatch(
      addItem({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        qty: 1,
      })
    );
  };

  return (
    <div className="container mx-auto px-4">
      <form onSubmit={searchHandler} className="flex space-x-2 mb-4">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="border p-2 flex-grow"
          placeholder="Search products..."
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-2"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Search
        </button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((prod) => (
          <div
            key={prod._id}
            className="bg-white p-4 shadow rounded flex flex-col"
          >
            <Link to={`/product/${prod.slug}`}>
            { /* Use a helper to ensure a valid image URL. If the product
               doesn't have an image (for instance if the upload failed), fall
               back to a placeholder. When serving a relative path such as
               `/uploads/filename.png`, Vite's dev proxy will correctly
               forward the request to the backend on port 5000. */ }
            <img
                src={prod.image && prod.image.trim() !== '' ? prod.image : 'https://via.placeholder.com/300x200?text=No+Image'}
                alt={prod.name}
                className="h-40 object-cover w-full mb-2 rounded"
              />
            </Link>
            <Link
              to={`/product/${prod.slug}`}
              className="font-semibold hover:underline"
            >
              {prod.name}
            </Link>
            <p className="text-gray-500">
              {prod.brand} • {prod.category}
            </p>
            {prod.seller && (
              <p className="text-sm text-gray-400">
                Seller: {prod.seller.shopName || prod.seller.name}
              </p>
            )}
            {/* Show prices in Bangladeshi Taka */}
            <p className="font-bold mt-auto mb-2">
              ৳{prod.price.toFixed(2)}
            </p>
            <button
              onClick={() => addToCart(prod)}
              className="bg-green-500 text-white p-2 rounded"
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
      {/* Pagination controls */}
      {pages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          <button
            onClick={() => currentPage > 1 && fetchProducts(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded ${
              currentPage === 1 ? 'bg-gray-300 text-gray-500' : 'bg-blue-500 text-white'
            }`}
          >
            Prev
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => fetchProducts(num)}
              className={`px-3 py-1 rounded ${
                num === currentPage ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => currentPage < pages && fetchProducts(currentPage + 1)}
            disabled={currentPage === pages}
            className={`px-3 py-1 rounded ${
              currentPage === pages ? 'bg-gray-300 text-gray-500' : 'bg-blue-500 text-white'
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;