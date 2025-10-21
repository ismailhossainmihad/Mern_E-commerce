import { createSlice } from '@reduxjs/toolkit';

const initialUser = JSON.parse(localStorage.getItem('user')) || null;

// Authentication slice stores the logged in user and persists it
// in localStorage. When the user logs out the storage is cleared.
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: initialUser },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      localStorage.setItem('user', JSON.stringify(action.payload));
    },
    logout(state) {
      state.user = null;
      localStorage.removeItem('user');
      localStorage.removeItem('cartItems');
    },
  },
});

export const { setUser, logout } = authSlice.actions;
export default authSlice.reducer;