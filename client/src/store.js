import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import cartReducer from './slices/cartSlice.js';

// Central Redux store combining authentication and cart slices. Other
// slices can be added here as the application grows.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
  },
});