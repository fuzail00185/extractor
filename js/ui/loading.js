let currentTitle = '';

export function showLoading(title = 'Working...') {
  currentTitle = title;
  const root = document.getElementById('loading-root');
  if (!root) return;
  root.innerHTML = `
    <div class="rounded-xl bg-white p-6 shadow-xl flex flex-col items-center gap-4">
      <div class="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      <div class="text-sm font-medium text-slate-700" id="loading-title">${title}</div>
      <div class="h-2 w-56 overflow-hidden rounded-full bg-slate-200">
        <div class="h-full bg-brand-500 transition-all duration-300" id="loading-bar" style="width:0%"></div>
      </div>
    </div>`;
  root.classList.remove('hidden');
  root.classList.add('flex');
}

export function updateLoading(text, progress = null) {
  const title = document.getElementById('loading-title');
  const bar = document.getElementById('loading-bar');
  if (title && text) title.textContent = text;
  if (bar && progress !== null) {
    bar.style.width = Math.max(0, Math.min(100, progress * 100)) + '%';
  }
}

export function hideLoading() {
  const root = document.getElementById('loading-root');
  if (!root) return;
  root.classList.add('hidden');
  root.classList.remove('flex');
  root.innerHTML = '';
  currentTitle = '';
}