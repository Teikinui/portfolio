import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import '@fontsource-variable/geist';
import '@fontsource/ibm-plex-mono/400.css';
import './styles/base.css';
import './styles/film.css';
import './styles/motion.css';
import './styles/document.css';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
if (root.firstElementChild) hydrateRoot(root, app); else createRoot(root).render(app);
