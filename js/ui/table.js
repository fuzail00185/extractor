import { CLASS_NAMES } from '../config/classes.js';
import { GENDERS } from '../config/constants.js';

export class ReviewTable {
  constructor(container, options) {
    this.container = container;
    this.options = options || {};
    this.columns = this.options.columns || [];
    this.rows = [];
    this.selection = new Set();
    this.filters = { search: '', class: '', gender: '' };
    this.sortKey = null;
    this.sortDir = 1;
    this.callbacks = this.options.callbacks || {};
    this.render();
  }

  setData(rows) {
    this.rows = rows || [];
    this.selection = new Set();
    this.render();
  }

  updateFilters(filters) {
    Object.assign(this.filters, filters);
    this.render();
  }

  getFiltered() {
    let out = this.rows.slice();
    const q = this.filters.search.toLowerCase().trim();
    if (q) {
      out = out.filter((r) => {
        const hay = [r.surname, r.firstName, r.otherName, r.admissionNumber, r.originalFullName]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }
    if (this.filters.class) out = out.filter((r) => r.class === this.filters.class);
    if (this.filters.gender) out = out.filter((r) => r.gender === this.filters.gender);

    if (this.sortKey) {
      out.sort((a, b) => {
        const av = String(a[this.sortKey] || '').toLowerCase();
        const bv = String(b[this.sortKey] || '').toLowerCase();
        return av.localeCompare(bv) * this.sortDir;
      });
    }
    return out;
  }

  render() {
    const filtered = this.getFiltered();
    const self = this;
    const allSelected = filtered.length > 0 && filtered.every((r) => self.selection.has(r.id));

    let html = `
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <input type="search" data-filter="search" placeholder="Search name or admission..." class="input w-56" value="${this.filters.search}">
        <select data-filter="class" class="input w-44">
          <option value="">All classes</option>
          ${CLASS_NAMES.map((c) => `<option value="${c}" ${c === this.filters.class ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
        <select data-filter="gender" class="input w-36">
          <option value="">All genders</option>
          ${GENDERS.map((g) => `<option value="${g}" ${g === this.filters.gender ? 'selected' : ''}>${g}</option>`).join('')}
        </select>
        <span class="ml-auto text-xs text-slate-500">${filtered.length} of ${this.rows.length} shown</span>
      </div>
      <div class="overflow-x-auto rounded-lg ring-1 ring-slate-200">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-3 py-2">
              <input type="checkbox" data-action="select-all" ${allSelected ? 'checked' : ''}>
            </th>
            ${this.columns
              .map(
                (c) =>
                  `<th class="px-3 py-2 cursor-pointer select-none" data-sort="${c.key}">${c.label}${
                    this.sortKey === c.key ? (this.sortDir === 1 ? ' \u2191' : ' \u2193') : ''
                  }</th>`
              )
              .join('')}
            ${this.options.actions !== false ? '<th class="px-3 py-2 text-right">Actions</th>' : ''}
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">`;

    if (filtered.length === 0) {
      html += '<tr><td colspan="99" class="px-3 py-10 text-center text-slate-400">No records found.</td></tr>';
    } else {
      filtered.forEach((row, i) => {
        const checked = self.selection.has(row.id) ? 'checked' : '';
        html += `<tr class="${i % 2 ? 'bg-slate-50/50' : ''} hover:bg-brand-50/40" data-id="${row.id}">
          <td class="px-3 py-2"><input type="checkbox" data-action="toggle" ${checked}></td>`;
        for (const c of self.columns) {
          html += `<td class="px-3 py-2 ${c.class || ''}">${c.render ? c.render(row) : row[c.key] || ''}</td>`;
        }
        if (self.options.actions !== false) {
          html += `<td class="px-3 py-2 text-right whitespace-nowrap">
            <div class="flex justify-end gap-1">
              <button data-action="view" class="btn-ghost !px-2 !py-1 text-xs" title="View">View</button>
              <button data-action="edit" class="btn-ghost !px-2 !py-1 text-xs" title="Edit">Edit</button>
              <button data-action="delete" class="btn-ghost !px-2 !py-1 text-xs text-red-600" title="Delete">Delete</button>
            </div>
          </td>`;
        }
        html += '</tr>';
      });
    }

    html += '</tbody></table></div>';

    this.container.innerHTML = html;

    this.container.querySelectorAll('[data-filter]').forEach((el) => {
      el.addEventListener('input', (e) => {
        const key = el.dataset.filter;
        const value = key === 'search' ? el.value : el.value;
        self.filters[key] = value;
        self.render();
      });
    });

    this.container.querySelectorAll('[data-sort]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.dataset.sort;
        if (self.sortKey === key) {
          self.sortDir = -self.sortDir;
        } else {
          self.sortKey = key;
          self.sortDir = 1;
        }
        self.render();
      });
    });

    this.container.querySelectorAll('[data-action="toggle"]').forEach((el) => {
      el.addEventListener('change', (e) => {
        const tr = e.target.closest('tr');
        const id = tr.dataset.id;
        if (e.target.checked) self.selection.add(id);
        else self.selection.delete(id);
        if (self.callbacks.onSelectionChange) self.callbacks.onSelectionChange(self.getSelection());
      });
    });

    const selAll = this.container.querySelector('[data-action="select-all"]');
    if (selAll) {
      selAll.addEventListener('change', (e) => {
        const filteredIds = filtered.map((r) => r.id);
        if (e.target.checked) filteredIds.forEach((id) => self.selection.add(id));
        else filteredIds.forEach((id) => self.selection.delete(id));
        self.render();
        if (self.callbacks.onSelectionChange) self.callbacks.onSelectionChange(self.getSelection());
      });
    }

    this.container.querySelectorAll('[data-action]').forEach((el) => {
      const action = el.dataset.action;
      if (action === 'toggle' || action === 'select-all' || action === 'view' || action === 'edit' || action === 'delete') {
        el.addEventListener('click', (e) => {
          if (action === 'toggle' || action === 'select-all') return;
          const tr = e.target.closest('tr');
          const row = self.rows.find((r) => String(r.id) === String(tr.dataset.id));
          if (row && self.callbacks[action]) self.callbacks[action](row, e);
        });
      }
    });
  }

  getSelection() {
    return this.rows.filter((r) => this.selection.has(r.id));
  }

  getSelectedIds() {
    return Array.from(this.selection);
  }
}