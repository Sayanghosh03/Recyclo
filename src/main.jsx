import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import './styles/home.css';
import './styles/site-shell.css';
import './styles/marketplace.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
