import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import App from './App.jsx';
import { store } from './store.js';
import './index.css';

// -----------------------------------------------------------------------------
// Configure axios base URL
//
// In development, Vite proxies requests beginning with /api and /uploads
// to the local backend. In production (e.g. on Vercel) this value should
// be supplied via an environment variable VITE_API_BASE pointing at your
// deployed backend (for example, https://my-backend.onrender.com).
import axios from 'axios';
// Set the axios base URL from the environment. If VITE_API_BASE is not
// provided (during local development), axios will default to the current
// domain, relying on the Vite proxy configuration for API requests.
axios.defaults.baseURL = import.meta.env.VITE_API_BASE || '';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);