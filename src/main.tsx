import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import '@fontsource/vazirmatn/300.css';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import '@fontsource/vazirmatn/900.css';
import '@fontsource/kanit/latin-400.css';
import '@fontsource/kanit/latin-500.css';
import '@fontsource/kanit/latin-600.css';
import '@fontsource/kanit/latin-700.css';
import '@fontsource/montserrat/latin-400.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';
import './index.css';

const rootEl = document.getElementById('root')!;
// The server injects a skeleton/SEO snapshot into #root; clear it before
// mounting so React replaces it cleanly instead of flashing raw text
// alongside (or hydrating against) the app.
rootEl.replaceChildren();
rootEl.setAttribute('aria-busy', 'false');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
