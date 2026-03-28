import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

import { BrowserRouter } from "react-router-dom";

const APP_BASENAME = '/react';

function normalizeToReactBase() {
  const { origin, pathname, search, hash } = window.location;
  const legacyPrefix = '/public/react';

  if (pathname.startsWith(legacyPrefix)) {
    const rest = pathname.slice(legacyPrefix.length) || '/';
    window.location.replace(`${origin}${APP_BASENAME}${rest}${search}${hash}`);
    return false;
  }

  if (!pathname.startsWith(APP_BASENAME)) {
    window.location.replace(`${origin}${APP_BASENAME}${search}${hash}`);
    return false;
  }

  return true;
}

const root = ReactDOM.createRoot(document.getElementById('root'));

if (normalizeToReactBase()) {
  root.render(
    <BrowserRouter basename={APP_BASENAME}>
      <App />
    </BrowserRouter>
  );
}

reportWebVitals();
