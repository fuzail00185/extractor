import { setViewContainer, registerRoute, start } from './ui/router.js';
import {
  renderDashboard,
  renderImport,
  renderReview,
  renderRecords,
  renderPrint,
  renderSeed,
  renderSettings
} from './ui/views.js';

function updateOfflineIndicator() {
  const el = document.getElementById('offline-indicator');
  if (!el) return;
  if (navigator.onLine) {
    el.className = 'flex items-center gap-2 text-emerald-400';
    el.innerHTML = '<span class="inline-block h-2 w-2 rounded-full bg-emerald-400"></span><span>\u2713 Working Offline</span>';
  } else {
    el.className = 'flex items-center gap-2 text-amber-400';
    el.innerHTML = '<span class="inline-block h-2 w-2 rounded-full bg-amber-400"></span><span>\u25CF Offline Mode</span>';
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('service-worker.js')
      .then(() => updateOfflineIndicator())
      .catch(() => {});
  });
}

function initShell() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const menuBtn = document.getElementById('menu-btn');

  function closeSidebar() {
    sidebar.classList.remove('-translate-x-full');
    sidebar.classList.add('-translate-x-full');
    overlay.classList.add('hidden');
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('-translate-x-full');
      overlay.classList.toggle('hidden');
    });
  }
  if (overlay) {
    overlay.addEventListener('click', closeSidebar);
  }
  document.querySelectorAll('#nav .nav-link').forEach((a) => {
    a.addEventListener('click', closeSidebar);
  });

  window.addEventListener('online', updateOfflineIndicator);
  window.addEventListener('offline', updateOfflineIndicator);
  updateOfflineIndicator();
}

function boot() {
  const view = document.getElementById('view');
  setViewContainer(view);

  registerRoute('dashboard', renderDashboard);
  registerRoute('import', renderImport);
  registerRoute('review', renderReview);
  registerRoute('records', renderRecords);
  registerRoute('print', renderPrint);
  registerRoute('seed', renderSeed);
  registerRoute('settings', renderSettings);

  initShell();
  registerServiceWorker();
  start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}