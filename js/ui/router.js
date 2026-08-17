const routes = new Map();
let current = null;
let container = null;

export function registerRoute(name, renderer) {
  routes.set(name, renderer);
}

export function setViewContainer(el) {
  container = el;
}

export function getCurrentRoute() {
  return current;
}

export function navigateTo(name, params) {
  if (!routes.has(name)) {
    window.location.hash = '#/dashboard';
    return;
  }
  window.location.hash = '#/' + name;
  render(name, params);
}

export function render(name, params) {
  if (!routes.has(name)) {
    name = 'dashboard';
  }
  current = name;
  const renderer = routes.get(name);
  const loading = document.getElementById('view-loading');
  if (loading) loading.classList.remove('hidden');

  Promise.resolve()
    .then(() => renderer(container, params || {}))
    .catch((err) => {
      container.innerHTML = `
        <div class="card border-l-4 border-red-500">
          <p class="font-semibold text-red-600">Failed to render ${name}</p>
          <p class="text-sm text-slate-500 mt-1">${err && err.message ? err.message : 'Unknown error'}</p>
        </div>`;
    })
    .finally(() => {
      if (loading) loading.classList.add('hidden');
    });

  highlightNav(name);
}

function highlightNav(name) {
  document.querySelectorAll('#nav .nav-link').forEach((el) => {
    const active = el.dataset.route === name;
    el.classList.toggle('bg-slate-800', active);
    el.classList.toggle('text-white', active);
    el.classList.toggle('font-medium', active);
  });
}

export function parseHash() {
  const hash = window.location.hash || '#/dashboard';
  const parts = hash.replace(/^#\/?/, '').split('/');
  const name = parts[0] || 'dashboard';
  const params = {};
  for (let i = 1; i < parts.length; i += 2) {
    params[parts[i]] = decodeURIComponent(parts[i + 1] || '');
  }
  return { name, params };
}

export function initRouter() {
  window.addEventListener('hashchange', () => {
    const { name, params } = parseHash();
    render(name, params);
  });
}

export function start() {
  initRouter();
  const { name, params } = parseHash();
  render(name, params);
}