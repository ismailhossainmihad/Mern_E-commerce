import { useSelector, useDispatch } from 'react-redux';
import { removeItem, updateQty } from '../slices/cartSlice.js';
import { Link, useNavigate } from 'react-router-dom';

const Cart = () => {
  const { items } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const checkoutHandler = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate('/checkout');
    }
  };

  const subtotal = items.reduce((acc, item) => acc + item.price * item.qty, 0);

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Shopping Cart</h2>
      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.product}
                className="flex items-center space-x-4 bg-white p-2 rounded shadow"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded"
                />
                <Link to={`/product/${item.product}`} className="flex-1">
                  {item.name}
                </Link>
                {/* Display price in Bangladeshi Taka. Use the Taka currency symbol (৳) instead of the dollar sign */}
                <p>৳{item.price.toFixed(2)}</p>
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) =>
                    dispatch(
                      updateQty({
                        product: item.product,
                        qty: Number(e.target.value),
                      })
                    )
                  }
                  className="border p-1 w-16"
                />
                <button
                  onClick={() => dispatch(removeItem(item.product))}
                  className="text-red-500"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 bg-white rounded shadow">
            <p className="text-lg font-bold">
              Subtotal ({items.reduce((acc, i) => acc + i.qty, 0)} items): ৳
              {subtotal.toFixed(2)}
            </p>
            <button
              onClick={checkoutHandler}
              className="mt-2 bg-green-500 text-white px-4 py-2 rounded"
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;