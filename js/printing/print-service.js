import { renderStudentSheets } from './print-template.js';

const PRINT_STYLE = `
  <style>
    .sheet {
      width: 100%;
      font-family: Arial, Helvetica, sans-serif;
      page-break-after: always;
    }
    .sheet-head {
      border-bottom: 2px solid #1e6bea;
      padding-bottom: 8px;
      margin-bottom: 12px;
      display: flex;
      justify-content: space-between;
    }
    .sheet-title { font-size: 16px; font-weight: 700; color: #1e6bea; }
    .sheet-sub { font-size: 12px; color: #475569; }
    .sheet-body { font-size: 13px; }
    .sheet-name { font-size: 18px; font-weight: 700; margin-bottom: 12px; }
    .row { display: flex; border-bottom: 1px solid #e2e8f0; padding: 4px 0; }
    .row-label { width: 45%; color: #475569; font-weight: 600; }
    .row-value { width: 55%; }
    .sheet-foot { margin-top: 16px; font-size: 11px; color: #94a3b8; }
    .page-break { page-break-after: always; }
    @page { size: A4; margin: 12mm; }
  </style>
`;

export function printStudents(students) {
  if (!students || students.length === 0) return;
  const root = document.getElementById('print-root');
  const win = window.open('', '_blank', 'width=900,height=1100');

  if (!win) {
    root.innerHTML = '<div class="print-doc">' + PRINT_STYLE + renderStudentSheets(students) + '</div>';
    root.classList.remove('hidden');
    window.print();
    root.classList.add('hidden');
    root.innerHTML = '';
    return;
  }

  win.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Student Records</title>' +
      PRINT_STYLE +
      '</head><body>' +
      renderStudentSheets(students) +
      '</body></html>'
  );
  win.document.close();
  win.focus();
  win.onload = () => {
    setTimeout(() => {
      win.print();
      setTimeout(() => win.close(), 500);
    }, 250);
  };
}

export function printAvailable() {
  return typeof window !== 'undefined' && typeof window.print === 'function';
}