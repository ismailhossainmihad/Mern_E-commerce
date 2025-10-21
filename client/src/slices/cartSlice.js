import { createSlice } from '@reduxjs/toolkit';

const initialItems = JSON.parse(localStorage.getItem('cartItems')) || [];

// Cart slice tracks products added to the shopping cart and persists
// them to localStorage. Quantities can be incremented, updated or
// removed entirely. The cart is cleared after a successful order.
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: initialItems },
  reducers: {
    addItem(state, action) {
      const item = action.payload;
      const exist = state.items.find((i) => i.product === item.product);
      if (exist) {
        exist.qty += item.qty;
      } else {
        state.items.push(item);
      }
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    removeItem(state, action) {
      const productId = action.payload;
      state.items = state.items.filter((i) => i.product !== productId);
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    updateQty(state, action) {
      const { product, qty } = action.payload;
      const item = state.items.find((i) => i.product === product);
      if (item) {
        item.qty = qty;
      }
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    clear(state) {
      state.items = [];
      localStorage.removeItem('cartItems');
    },
  },
});

export const { addItem, removeItem, updateQty, clear } = cartSlice.actions;
export default cartSlice.reducer;