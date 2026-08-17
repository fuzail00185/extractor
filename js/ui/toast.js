export function toast(message, type = 'info', duration = 4000) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const colors = {
    info: 'bg-slate-800 text-white',
    success: 'bg-emerald-600 text-white',
    error: 'bg-red-600 text-white',
    warning: 'bg-amber-500 text-white'
  };

  const el = document.createElement('div');
  el.className =
    'toast rounded-lg px-4 py-3 text-sm shadow-lg ring-1 ring-black/10 flex items-start justify-between gap-3 ' +
    (colors[type] || colors.info);
  const msg = document.createElement('span');
  msg.textContent = message;
  const close = document.createElement('button');
  close.textContent = '\u2715';
  close.className = 'ml-2 text-white/70 hover:text-white';
  close.onclick = () => el.remove();
  el.appendChild(msg);
  el.appendChild(close);
  root.appendChild(el);

  setTimeout(() => {
    el.style.transition = 'opacity 0.3s';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, duration);
}

export function toastError(err) {
  toast(err && err.message ? err.message : 'An unexpected error occurred.', 'error', 6000);
}

export function toastSuccess(message) {
  toast(message, 'success');
}

export function toastWarning(message) {
  toast(message, 'warning');
}