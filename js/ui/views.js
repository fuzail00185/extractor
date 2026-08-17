import { CLASS_NAMES, getClass } from '../config/classes.js';
import { NA, CSV_HEADERS, RELIGIONS } from '../config/constants.js';
import { getState, clearPending } from './state.js';
import { ReviewTable } from './table.js';
import { openModal } from './modal.js';
import { buildStudentForm, readStudentForm } from './student-form.js';
import { validateStudent, validateBatch } from '../students/validator.js';
import { toastError, toastSuccess, toastWarning } from './toast.js';
import { showLoading, hideLoading } from './loading.js';
import { escapeHtml, section } from './components.js';
import { runImportPipeline } from '../pdf/import-pipeline.js';
import { buildRecordsFromNames, saveBatch, updateStudentRecord, deleteStudentRecord } from '../students/student-service.js';
import { exportStudentsToCsv, buildExportFilename } from '../csv/csv-exporter.js';
import { printStudents } from '../printing/print-service.js';
import { getAllStudents, countStudents, deleteStudentsBulk } from '../db/students.db.js';
import { countImports, clearImports } from '../db/imports.db.js';
import { getSeedConfig, setSeedConfig } from '../db/settings.db.js';
import { DEFAULT_SEED_CONFIG } from '../config/seed.js';

function tempId(index) {
  return 'tmp_' + index;
}

function renderDashboard(container) {
  const state = getState();
  Promise.all([countStudents(), countImports()])
    .then(([studentCount, importCount]) => {
      container.innerHTML = `
        <h1 class="mb-4 text-xl font-bold text-slate-800">Dashboard</h1>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div class="card">
            <div class="text-3xl font-bold text-brand-700">${studentCount}</div>
            <div class="text-sm text-slate-500">Saved student records</div>
          </div>
          <div class="card">
            <div class="text-3xl font-bold text-brand-700">${importCount}</div>
            <div class="text-sm text-slate-500">PDF imports</div>
          </div>
          <div class="card">
            <div class="text-3xl font-bold text-emerald-600">${state.pending ? state.pending.records.length : 0}</div>
            <div class="text-sm text-slate-500">Awaiting review</div>
          </div>
        </div>
        <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="card">
            <h2 class="section-title mb-2">Import a score sheet</h2>
            <p class="text-sm text-slate-500 mb-3">Upload a PDF score sheet to extract student names automatically.</p>
            <a href="#/import" class="btn-primary">Import PDF</a>
          </div>
          <div class="card">
            <h2 class="section-title mb-2">${state.pending ? 'Continue review' : 'No pending import'}</h2>
            <p class="text-sm text-slate-500 mb-3">${state.pending ? state.pending.records.length + ' students extracted, ready for review and editing.' : 'Start by importing a PDF, then review before saving.'}</p>
            ${state.pending ? '<a href="#/review" class="btn-primary">Review Students</a>' : '<a href="#/records" class="btn-secondary">View Records</a>'}
          </div>
        </div>
        ${state.pending
          ? `<div class="card mt-6">
              <h2 class="section-title mb-2">Current import</h2>
              <p class="text-sm text-slate-500">${escapeHtml(state.pending.meta.fileName)} &middot; ${state.pending.pageCount} pages &middot; Class: ${escapeHtml(state.pending.detectedClass || 'Not detected')} &middot; ${state.pending.records.length} students</p>
            </div>`
          : ''}
      `;
    })
    .catch((err) => {
      container.innerHTML = `<div class="card"><p class="text-red-600">${escapeHtml(err.message)}</p></div>`;
    });
}

function renderImport(container) {
  const state = getState();
  container.innerHTML = `
    <h1 class="mb-4 text-xl font-bold text-slate-800">PDF Import</h1>
    <div class="card" id="import-card">
      <div id="upload-zone" class="rounded-xl border-2 border-dashed border-slate-300 p-10 text-center transition hover:border-brand-500 hover:bg-brand-50/30">
        <div class="mb-2 text-4xl">&#128196;</div>
        <p class="font-medium text-slate-700">Drop a PDF score sheet here or click to browse</p>
        <p class="mt-1 text-xs text-slate-400">Text and scanned PDFs supported &middot; max 50 MB</p>
        <input type="file" id="pdf-file" accept="application/pdf" class="hidden">
      </div>
      <div id="import-result" class="mt-4"></div>
    </div>
  `;

  const zone = container.querySelector('#upload-zone');
  const input = container.querySelector('#pdf-file');
  const result = container.querySelector('#import-result');

  zone.addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    if (input.files && input.files[0]) startImport(input.files[0]);
  });
  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('border-brand-500', 'bg-brand-50/30');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('border-brand-500', 'bg-brand-50/30'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('border-brand-500', 'bg-brand-50/30');
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) startImport(file);
  });

  async function startImport(file) {
    result.innerHTML = '';
    zone.innerHTML = `
      <div class="flex flex-col items-center gap-2">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
        <p class="font-medium text-slate-700" id="import-status">Preparing...</p>
      </div>`;
    zone.classList.add('pointer-events-none');

    try {
      let pipeline = null;
      pipeline = await runImportPipeline(file, (message, progress) => {
        const el = document.getElementById('import-status');
        if (el) el.textContent = message;
      });

      const seedConfig = (await getSeedConfig()) || DEFAULT_SEED_CONFIG;
      const records = await buildRecordsFromNames(pipeline.names, {
        className: pipeline.detectedClass || 'NA',
        seedConfig
      });

      state.pending = {
        meta: {
          fileName: file.name,
          fileSize: file.size,
          pageCount: pipeline.pageCount,
          detectedClass: pipeline.detectedClass || 'NA',
          studentCount: records.length,
          mode: pipeline.mode,
          status: 'extracted'
        },
        detectedClass: pipeline.detectedClass,
        pageCount: pipeline.pageCount,
        mode: pipeline.mode,
        names: pipeline.names,
        records
      };

      renderImportResult();
    } catch (err) {
      zone.innerHTML = `
        <p class="font-semibold text-red-600">Import failed</p>
        <p class="mt-1 text-sm text-slate-500">${escapeHtml(err.message)}</p>
        <button class="btn-secondary mt-4" onclick="location.reload()">Try again</button>`;
    }
  }

  function renderImportResult() {
    const p = state.pending;
    const rows = p.records
      .slice(0, 8)
      .map(
        (r, i) =>
          `<tr><td class="px-3 py-1">${i + 1}</td><td class="px-3 py-1">${escapeHtml(r.originalFullName)}</td><td class="px-3 py-1">${escapeHtml(r.surname)}</td><td class="px-3 py-1">${escapeHtml(r.firstName)}</td><td class="px-3 py-1">${escapeHtml(r.gender)}</td></tr>`
      )
      .join('');

    zone.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-lg text-emerald-600">&#10003;</span>
        <div>
          <p class="font-semibold text-slate-800">Extraction complete</p>
          <p class="text-xs text-slate-500">${escapeHtml(p.meta.fileName)} &middot; ${p.pageCount} pages &middot; ${p.mode.toUpperCase()} &middot; ${p.records.length} students</p>
        </div>
      </div>`;

    result.innerHTML = `
      <div class="card">
        <div class="mb-3 flex flex-wrap items-end gap-3">
          <div class="w-64">
            <label class="label">Class</label>
            <select id="pick-class" class="input">
              <option value="">Select class (manual)</option>
              ${CLASS_NAMES.map((c) => `<option value="${c}" ${c === p.detectedClass ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
            ${p.detectedClass ? `<p class="mt-1 text-xs text-emerald-600">Auto-detected: ${escapeHtml(p.detectedClass)}</p>` : '<p class="mt-1 text-xs text-amber-600">Could not auto-detect. Select a class.</p>'}
          </div>
          <div class="flex gap-2">
            <button id="apply-class" class="btn-secondary">Apply Class</button>
            <button id="go-review" class="btn-primary">Review ${p.records.length} Students</button>
          </div>
        </div>
        <h3 class="mb-2 text-sm font-semibold text-slate-700">Extracted names (first ${Math.min(8, p.records.length)} of ${p.records.length})</h3>
        <div class="overflow-x-auto rounded-lg ring-1 ring-slate-200">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th class="px-3 py-2">#</th><th class="px-3 py-2">Original</th><th class="px-3 py-2">Surname</th><th class="px-3 py-2">First Name</th><th class="px-3 py-2">Gender</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">${rows}</tbody>
          </table>
        </div>
      </div>`;

    const pick = result.querySelector('#pick-class');
    const apply = result.querySelector('#apply-class');
    apply.addEventListener('click', () => {
      const cls = pick.value;
      if (!cls) {
        toastWarning('Select a class first.');
        return;
      }
      state.pending.records = state.pending.records.map((r) => {
        const c = getClass(cls);
        return { ...r, class: cls, level: c ? c.level : r.level };
      });
      state.pending.detectedClass = cls;
      toastSuccess('Class applied to all extracted records.');
    });
    result.querySelector('#go-review').addEventListener('click', () => {
      const cls = pick.value;
      if (cls) {
        state.pending.records = state.pending.records.map((r) => {
          const c = getClass(cls);
          return { ...r, class: cls, level: c ? c.level : r.level };
        });
        state.pending.detectedClass = cls;
      }
      window.location.hash = '#/review';
    });
  }
}

function openStudentModal(student, onSave, onDelete) {
  const content = buildStudentForm(student);
  const m = openModal({
    title: 'Edit Student Record',
    content,
    actions: [
      onDelete
        ? { label: 'Delete', class: 'btn-danger', onClick: (close) => onDelete(close) }
        : null,
      { label: 'Cancel', class: 'btn-secondary', onClick: (close) => close() },
      { label: 'Save', class: 'btn-primary', onClick: (close) => save(close) }
    ].filter(Boolean)
  });

  function save(close) {
    const updated = readStudentForm(student);
    const v = validateStudent(updated);
    if (v.errors.length) {
      toastWarning('Cannot save: ' + v.errors.join(' '));
      return;
    }
    onSave(updated);
    close();
  }
}

function renderReview(container) {
  const state = getState();
  if (!state.pending || !state.pending.records.length) {
    container.innerHTML = `
      <h1 class="mb-4 text-xl font-bold text-slate-800">Student Review</h1>
      <div class="card text-center py-10">
        <p class="text-slate-500">No pending extraction.</p>
        <a href="#/import" class="btn-primary mt-4">Import a PDF</a>
      </div>`;
    return;
  }

  const pending = state.pending;
  pending.records = pending.records.map((r, i) => ({ ...r, id: r.id || tempId(i) }));

  container.innerHTML = `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-slate-800">Student Review</h1>
        <p class="text-xs text-slate-500">${escapeHtml(pending.meta.fileName)} &middot; ${pending.records.length} students &middot; Class: ${escapeHtml(pending.detectedClass || 'Not selected')}</p>
      </div>
      <div class="flex gap-2">
        <button id="export-csv" class="btn-secondary">Export CSV</button>
        <button id="save-records" class="btn-primary">Save to Records</button>
      </div>
    </div>
    <div id="review-report" class="mb-3"></div>
    <div id="review-table"></div>
  `;

  const report = validateBatch(pending.records);
  const reportEl = container.querySelector('#review-report');
  reportEl.innerHTML = `
    ${report.errors.length ? `<div class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200 mb-2"><strong>${report.errors.length} critical issue(s)</strong>: ${escapeHtml(report.errors.slice(0, 5).join(' '))}${report.errors.length > 5 ? ' ...' : ''}</div>` : ''}
    ${report.warnings.length ? `<div class="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700 ring-1 ring-amber-200"><strong>${report.warnings.length} warning(s)</strong> &middot; NA fields that you may fill in later.</div>` : ''}
  `;

  const tableEl = container.querySelector('#review-table');
  const table = new ReviewTable(tableEl, {
    columns: [
      { key: 'originalFullName', label: 'Student Name', render: (r) => escapeHtml(r.originalFullName) },
      { key: 'surname', label: 'Surname' },
      { key: 'firstName', label: 'First Name' },
      { key: 'otherName', label: 'Other Name' },
      { key: 'gender', label: 'Gender' },
      { key: 'class', label: 'Class' },
      { key: 'admissionNumber', label: 'Admission Number' },
      {
        key: 'status',
        label: 'Status',
        render: (r) => {
          const v = validateStudent(r);
          return v.errors.length
            ? '<span class="badge bg-red-100 text-red-700">Needs attention</span>'
            : '<span class="badge bg-emerald-100 text-emerald-700">Ready</span>';
        }
      }
    ],
    callbacks: {
      view: (row) => openStudentModal({ ...row }, () => {}),
      edit: (row) =>
        openStudentModal(row, (updated) => {
          const idx = pending.records.findIndex((r) => r.id === row.id);
          if (idx >= 0) pending.records[idx] = updated;
          table.setData(pending.records);
          toastSuccess('Record updated.');
        }),
      delete: (row) => {
        if (confirm('Delete this student from the pending batch?')) {
          pending.records = pending.records.filter((r) => r.id !== row.id);
          table.setData(pending.records);
          toastSuccess('Record removed from batch.');
        }
      }
    }
  });
  table.setData(pending.records);

  container.querySelector('#save-records').addEventListener('click', async () => {
    const finalReport = validateBatch(pending.records);
    if (!finalReport.valid) {
      toastError(new Error('Cannot save: ' + finalReport.errors.slice(0, 3).join(' ')));
      return;
    }
    showLoading('Saving records...');
    try {
      const imp = await saveBatch(pending.records, pending.meta);
      toastSuccess(imp.studentCount + ' students saved to records.');
      clearPending();
      hideLoading();
      window.location.hash = '#/records';
    } catch (err) {
      hideLoading();
      toastError(err);
    }
  });

  container.querySelector('#export-csv').addEventListener('click', () => {
    try {
      const filename = buildExportFilename('students_' + (pending.detectedClass || 'records'));
      exportStudentsToCsv(pending.records, filename);
      toastSuccess('CSV exported.');
    } catch (err) {
      toastError(err);
    }
  });
}

function renderRecords(container) {
  const state = getState();
  container.innerHTML = `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-slate-800">Student Records</h1>
        <p class="text-xs text-slate-500">Saved students stored locally in this browser.</p>
      </div>
      <div class="flex gap-2">
        <button id="bulk-delete" class="btn-danger hidden">Delete Selected</button>
        <button id="print-btn" class="btn-secondary">Print</button>
        <button id="export-csv" class="btn-primary">Export CSV</button>
      </div>
    </div>
    <div id="records-table"></div>
  `;

  const tableEl = container.querySelector('#records-table');
  const bulkBtn = container.querySelector('#bulk-delete');

  let table = null;

  getAllStudents()
    .then((students) => {
      table = new ReviewTable(tableEl, {
        columns: [
          { key: 'originalFullName', label: 'Student Name', render: (r) => escapeHtml(r.originalFullName) || escapeHtml(r.surname + ' ' + r.firstName) },
          { key: 'surname', label: 'Surname' },
          { key: 'firstName', label: 'First Name' },
          { key: 'gender', label: 'Gender' },
          { key: 'class', label: 'Class' },
          { key: 'admissionNumber', label: 'Admission Number' },
          { key: 'session', label: 'Session' }
        ],
        callbacks: {
          onSelectionChange: (sel) => {
            bulkBtn.classList.toggle('hidden', sel.length === 0);
          },
          view: (row) => openStudentModal({ ...row }, () => {}),
          edit: (row) =>
            openStudentModal(row, async (updated) => {
              try {
                await updateStudentRecord(updated);
                toastSuccess('Record updated.');
                reload();
              } catch (err) {
                toastError(err);
              }
            }),
          delete: (row) => {
            if (confirm('Delete this saved student record?')) {
              deleteStudentRecord(row.id)
                .then(() => {
                  toastSuccess('Record deleted.');
                  reload();
                })
                .catch(toastError);
            }
          }
        }
      });
      table.setData(students);
    })
    .catch(toastError);

  function reload() {
    getAllStudents().then((students) => table.setData(students)).catch(toastError);
  }

  bulkBtn.addEventListener('click', () => {
    const ids = table.getSelectedIds();
    if (!ids.length) return;
    if (confirm('Delete ' + ids.length + ' selected records?')) {
      deleteStudentsBulk(ids)
        .then(() => {
          toastSuccess('Selected records deleted.');
          reload();
        })
        .catch(toastError);
    }
  });

  container.querySelector('#export-csv').addEventListener('click', () => {
    getAllStudents().then((students) => {
      if (!students.length) {
        toastWarning('No records to export.');
        return;
      }
      try {
        exportStudentsToCsv(students, buildExportFilename('students'));
        toastSuccess('CSV exported with ' + students.length + ' records.');
      } catch (err) {
        toastError(err);
      }
    });
  });

  container.querySelector('#print-btn').addEventListener('click', () => {
    getAllStudents().then((students) => {
      if (!students.length) {
        toastWarning('No records to print.');
        return;
      }
      printStudents(students);
    });
  });
}

function renderPrint(container) {
  const state = getState();
  container.innerHTML = `
    <h1 class="mb-4 text-xl font-bold text-slate-800">Print Center</h1>
    <div class="card">
      <h2 class="section-title mb-2">Printable Student Information Sheets</h2>
      <p class="text-sm text-slate-500 mb-4">A4, one student per page. Only the student record is printed.</p>
      <div id="print-options"></div>
    </div>
  `;

  const opts = container.querySelector('#print-options');

  getAllStudents().then((students) => {
    if (!students.length) {
      opts.innerHTML = '<p class="text-slate-400">No saved records yet.</p>';
      return;
    }
    const all = students;
    const selected = new Set(all.map((s) => s.id));

    function renderOpts() {
      opts.innerHTML = `
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <button id="sel-all" class="btn-secondary !px-3 !py-1 text-xs">Select all</button>
          <button id="sel-none" class="btn-secondary !px-3 !py-1 text-xs">Clear</button>
          <span class="ml-auto text-xs text-slate-500">${selected.size} of ${all.length} selected</span>
        </div>
        <div class="max-h-72 overflow-y-auto rounded-lg ring-1 ring-slate-200">
          <table class="w-full text-left text-sm">
            <tbody class="divide-y divide-slate-100">
              ${all
                .map(
                  (s) => `<tr class="hover:bg-slate-50">
                    <td class="px-3 py-2"><input type="checkbox" data-id="${s.id}" ${selected.has(s.id) ? 'checked' : ''}></td>
                    <td class="px-3 py-2">${escapeHtml(s.surname + ' ' + s.firstName)}</td>
                    <td class="px-3 py-2 text-xs text-slate-500">${escapeHtml(s.class)} &middot; ${escapeHtml(s.admissionNumber)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="mt-4 flex gap-2">
          <button id="print-selected" class="btn-primary">Print ${selected.size} Records</button>
        </div>`;

      opts.querySelector('#sel-all').onclick = () => {
        all.forEach((s) => selected.add(s.id));
        renderOpts();
      };
      opts.querySelector('#sel-none').onclick = () => {
        selected.clear();
        renderOpts();
      };
      opts.querySelectorAll('input[type=checkbox]').forEach((el) => {
        el.addEventListener('change', (e) => {
          if (e.target.checked) selected.add(e.target.dataset.id);
          else selected.delete(e.target.dataset.id);
          renderOpts();
        });
      });
      opts.querySelector('#print-selected').onclick = () => {
        const toPrint = all.filter((s) => selected.has(s.id));
        if (!toPrint.length) {
          toastWarning('Select at least one record to print.');
          return;
        }
        printStudents(toPrint);
      };
    }
    renderOpts();
  });
}

function renderSeed(container) {
  const state = getState();
  getSeedConfig()
.then((cfg) => {
      const c = Object.assign({}, DEFAULT_SEED_CONFIG, cfg || {});
      container.innerHTML = `
        <h1 class="mb-4 text-xl font-bold text-slate-800">Seed Settings</h1>
        <div class="card max-w-2xl">
          <p class="text-sm text-slate-500 mb-4">Defaults applied to every automatically generated student record. You can still edit any field before export.</p>
          ${section('Default Values')}
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label class="label">Religion</label><select id="s-religion" class="input">${RELIGIONS.map((r) => `<option ${r === c.religion ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
            <div><label class="label">Session</label><input id="s-session" class="input" value="${escapeHtml(c.session)}"></div>
          </div>
          <div class="mt-3"><label class="label">Default Phone Number</label><input id="s-phone" class="input" value="${escapeHtml(c.phoneNumber)}"></div>
          <div class="mt-5 flex justify-end"><button id="save-seed" class="btn-primary">Save Seed Settings</button></div>
        </div>`;

      container.querySelector('#save-seed').addEventListener('click', async () => {
        const newCfg = {
          religion: document.getElementById('s-religion').value,
          session: document.getElementById('s-session').value || '2025/2026',
          phoneNumber: document.getElementById('s-phone').value || '08012345678'
        };
        await setSeedConfig(newCfg);
        toastSuccess('Seed settings saved.');
      });
    })
    .catch(toastError);
}

function renderSettings(container) {
  const state = getState();
  Promise.all([countStudents(), countImports()]).then(([students, imports]) => {
    container.innerHTML = `
      <h1 class="mb-4 text-xl font-bold text-slate-800">Settings</h1>
      <div class="card max-w-2xl">
        <h2 class="section-title mb-2">Data</h2>
        <p class="text-sm text-slate-500">${students} student records &middot; ${imports} import records.</p>
        <div class="mt-3 flex gap-2">
          <button id="clear-data" class="btn-danger">Clear All Student Data</button>
        </div>
        <div class="mt-8 border-t border-slate-200 pt-4">
          <h2 class="section-title mb-2">Offline</h2>
          <p class="text-sm text-slate-500">This application works fully offline after the first load. No data leaves this device.</p>
          <div id="offline-state" class="mt-2 text-sm"></div>
        </div>
        <div class="mt-8 border-t border-slate-200 pt-4">
          <h2 class="section-title mb-2">CSV Format</h2>
          <p class="text-sm text-slate-500 mb-2">One student per row with these exact headers:</p>
          <code class="block whitespace-pre-wrap break-all rounded bg-slate-50 p-3 text-xs text-slate-600">${escapeHtml(CSV_HEADERS.join(','))}</code>
        </div>
      </div>
    `;

    const offline = document.getElementById('offline-state');
    const setOfflineText = () => {
      offline.innerHTML = navigator.onLine
        ? '<span class="text-emerald-600">\u2713 Working Online</span>'
        : '<span class="text-slate-600">\u25CF Offline Mode \u00B7 fully functional</span>';
    };
    setOfflineText();
    window.addEventListener('online', setOfflineText);
    window.addEventListener('offline', setOfflineText);

    container.querySelector('#clear-data').addEventListener('click', async () => {
      if (!confirm('This will permanently delete all saved student records and import history. Continue?')) return;
      const { clearStudents } = await import('../db/students.db.js');
      await clearStudents();
      await clearImports();
      toastSuccess('All student data cleared.');
      renderSettings(container, state);
    });
  }).catch(toastError);
}

export { renderDashboard, renderImport, renderReview, renderRecords, renderPrint, renderSeed, renderSettings };


