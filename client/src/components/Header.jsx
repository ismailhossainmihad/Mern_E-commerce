import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../slices/authSlice.js';

/**
 * Simple navigation bar that adapts based on the authenticated user
 * state. Links to seller and admin dashboards are only shown when
 * appropriate. The cart and order links are available to all
 * authenticated users.
 */
const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <nav className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow mb-4 text-white">
      <div className="container mx-auto flex justify-between items-center p-4">
        <Link to="/" className="font-bold text-2xl">
          E‑Shop
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/cart" className="hover:text-gray-200">
            Cart
          </Link>
          {user ? (
            <>
              {user.role === 'seller' && (
                <Link to="/seller" className="hover:text-gray-200">
                  Seller
                </Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:text-gray-200">
                  Admin
                </Link>
              )}
              <Link to="/orders" className="hover:text-gray-200">
                Orders
              </Link>
              <Link to="/profile" className="hover:text-gray-200">
                {user.name}
              </Link>
              <button
                onClick={handleLogout}
                className="text-red-200 hover:text-red-300"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-gray-200">
                Login
              </Link>
              <Link to="/register" className="hover:text-gray-200">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;