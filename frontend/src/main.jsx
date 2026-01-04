import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { LangProvider } from './state/LangContext.jsx';
import { CartProvider } from './state/CartContext.jsx';
import { SettingsProvider } from './state/SettingsContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LangProvider>
      <SettingsProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </SettingsProvider>
    </LangProvider>
  </React.StrictMode>
);
