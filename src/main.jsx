import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Effet glace (GlassSurface de NStore) + barre en verre liquide : scripts de l'utilisateur, copiés tels quels
import './vendor/glass-surface.js';
import './vendor/liquid-tabbar.js';
import './vendor/liquid-tabbar.css';
import 'lenis/dist/lenis.css';
import './styles.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
