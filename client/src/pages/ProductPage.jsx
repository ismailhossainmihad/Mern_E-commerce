import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { addItem } from '../slices/cartSlice.js';

const ProductPage = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`/api/products/${slug}`);
        setProduct(data);
        setQty(1);
      } catch (err) {
        setProduct(null);
      }
    };
    fetchProduct();
  }, [slug]);

  const addToCartHandler = () => {
    if (!product) return;
    dispatch(
      addItem({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        qty,
      })
    );
    navigate('/cart');
  };

  if (!product) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4 flex flex-col md:flex-row gap-8">
      <img
        src={product.image}
        alt={product.name}
        className="w-full md:w-1/3 object-cover rounded"
      />
      <div className="flex-1">
        <h2 className="text-2xl font-bold mb-2">{product.name}</h2>
        <p className="text-gray-600">{product.description}</p>
        <p className="mt-2">
          <strong>Brand:</strong> {product.brand}
        </p>
        <p>
          <strong>Category:</strong> {product.category}
        </p>
        {product.seller && (
          <p>
            <strong>Seller:</strong>{' '}
            {product.seller.shopName || product.seller.name}
          </p>
        )}
        {/* Display product price in Bangladeshi Taka */}
        <p className="text-2xl font-bold my-4">
          ৳{product.price.toFixed(2)}
        </p>
        <div className="flex items-center mb-4">
          <label className="mr-2">Qty:</label>
          <select
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="border p-1"
          >
            {Array.from(
              { length: product.countInStock },
              (_, i) => i + 1
            ).map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={addToCartHandler}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductPage;