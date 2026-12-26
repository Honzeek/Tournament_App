/**
 * app.js - Hauptinitialisierung & PWA Service Worker Registration
 */
import { UI } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  const ui = new UI();
  ui.init();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('ServiceWorker registered with scope:', reg.scope))
        .catch(err => console.error('ServiceWorker registration failed:', err));
    });
  }
});
