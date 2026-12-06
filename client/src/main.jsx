import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { ToastContainer } from 'react-toastify';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <ToastContainer position="bottom-right" theme="dark" hideProgressBar />
  </StrictMode>,
);

// Loaded lazily so the public landing page works even before Firebase is configured.
import('./firebase/apiClient.js').catch((e) => console.warn('Auth client unavailable:', e.message));
