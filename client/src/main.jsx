import React from 'react';
import ReactDOM from 'react-dom/client';

// 7 existing Rakt-Setu stylesheets imported in exact cascade order
import './styles/global.css';
import './styles/components.css';
import './styles/auth.css';
import './styles/donor.css';
import './styles/hospital.css';
import './styles/blood-bank.css';
import './styles/landing-3d.css';
import './styles/theme-isolation.css';

import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
