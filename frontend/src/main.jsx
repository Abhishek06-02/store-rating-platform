import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// Custom premium styles
import './index.css';

// Import Bootstrap CSS and JS (with Popper)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
