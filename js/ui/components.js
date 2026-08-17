export function section(title, icon) {
  return `<h3 class="mb-3 mt-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-700 first:mt-0">
    ${icon ? `<span>${icon}</span>` : ''} ${title}
  </h3>`;
}

export function fieldRow(fields) {
  return `<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">${fields.join('')}</div>`;
}

export function textField({ id, label, value, required = false, placeholder = '' }) {
  return `
    <div>
      <label class="label" for="${id}">${label}${required ? ' <span class="text-red-500">*</span>' : ''}</label>
      <input id="${id}" type="text" class="input" value="${escapeHtml(value)}" placeholder="${placeholder}">
    </div>`;
}

export function selectField({ id, label, value, options, required = false }) {
  return `
    <div>
      <label class="label" for="${id}">${label}${required ? ' <span class="text-red-500">*</span>' : ''}</label>
      <select id="${id}" class="input">
        ${options.map((o) => `<option value="${escapeHtml(o)}" ${o === value ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
      </select>
    </div>`;
}

export function dateField({ id, label, value, required = false }) {
  return `
    <div>
      <label class="label" for="${id}">${label}${required ? ' <span class="text-red-500">*</span>' : ''}</label>
      <input id="${id}" type="date" class="input" value="${value || ''}">
    </div>`;
}

export function textareaField({ id, label, value, rows = 2 }) {
  return `
    <div>
      <label class="label" for="${id}">${label}</label>
      <textarea id="${id}" class="input" rows="${rows}">${escapeHtml(value)}</textarea>
    </div>`;
}

export function hiddenValueField({ id, label, value, hint = '' }) {
  return `
    <div>
      <label class="label" for="${id}">${label}</label>
      <input id="${id}" type="text" class="input bg-slate-50 text-slate-500" value="${escapeHtml(value)}" readonly>
      ${hint ? `<p class="mt-1 text-xs text-slate-400">${hint}</p>` : ''}
    </div>`;
}

export function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}