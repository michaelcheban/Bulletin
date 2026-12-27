import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-400-italic.css';
import '@fontsource/eb-garamond/latin-700.css';
import '@fontsource/eb-garamond/latin-700-italic.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
