let openModalCount = 0;

export function openModal({ title, content, onClose, actions }) {
  const root = document.getElementById('modal-root');
  const modalCount = ++openModalCount;

  const el = document.createElement('div');
  el.className =
    'fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 overflow-y-auto';
  el.dataset.modal = String(modalCount);
  el.innerHTML = `
    <div class="modal-panel my-8 w-full max-w-2xl rounded-xl bg-white shadow-2xl">
      <div class="flex items-center justify-between border-b border-slate-200 px-5 py-3">
        <h2 class="text-base font-semibold text-slate-800">${title}</h2>
        <button class="modal-close rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">&#10005;</button>
      </div>
      <div class="modal-body max-h-[70vh] overflow-y-auto px-5 py-4"></div>
      <div class="modal-footer flex justify-end gap-2 border-t border-slate-200 px-5 py-3"></div>
    </div>`;

  const body = el.querySelector('.modal-body');
  body.innerHTML = content;

  const footer = el.querySelector('.modal-footer');
  const closeBtn = el.querySelector('.modal-close');
  closeBtn.onclick = close;
  el.addEventListener('click', (e) => {
    if (e.target === el) close();
  });

  function close() {
    if (onClose) onClose();
    el.remove();
    if (--openModalCount < 0) openModalCount = 0;
  }

  if (actions && actions.length) {
    for (const a of actions) {
      const btn = document.createElement('button');
      btn.className = a.class || 'btn-secondary';
      btn.textContent = a.label;
      if (a.disabled) btn.disabled = true;
      btn.onclick = () => a.onClick(close);
      footer.appendChild(btn);
    }
  }

  root.appendChild(el);
  return {
    el,
    body,
    close,
    setBusy: (busy) => {
      footer.querySelectorAll('button').forEach((b) => (b.disabled = busy));
    }
  };
}

export function closeAllModals() {
  const root = document.getElementById('modal-root');
  root.innerHTML = '';
  openModalCount = 0;
}