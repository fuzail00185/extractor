# Student PDF Importer

Offline-first web app for a Nigerian school management system. Import student score sheets from a PDF, auto-detect the class, extract and parse student names, review and correct the data, then save to records, export an exact-format CSV, or print A4 student information sheets. Everything runs in the browser with no server and no internet once installed.

## How it works

1. **Import** — choose a PDF score sheet. The app first tries PDF.js text extraction; if the PDF is a scanned image with no text layer it automatically falls back to OCR (Tesseract.js, English) to recover the names.
2. **Class detection** — scans the sheet header for entries like `JSS 2A`, `SS 1B`, `PRIMARY 3` (28 classes supported).
3. **Name parsing** — each name is split into Surname / First Name / Other Name; gender is guessed from a Nigerian name dictionary; every missing field is seeded with the defaults below.
4. **Review** — check and edit every student in a review table before anything is saved.
5. **Save to Records** — commits the batch to IndexedDB; admission numbers default to `NA` and can be filled in manually during review.
6. **Export / Print** — download the exact CSV the management system expects, or print A4 information sheets for selected students.

## Tech

- Plain HTML5 + Tailwind CSS (precompiled, no CDN) + vanilla JavaScript ES modules
- IndexedDB (`StudentImporterDB`) as the offline source of truth
- PDF.js 4.10 and Tesseract.js 6, both vendored locally — no network needed at runtime
- Service worker + Cache API for full offline use (including OCR data)
- No backend, no build step required to run

## Running the app

```bash
npm install          # installs dev tooling (Tailwind, test libs, Puppeteer)
npm run serve        # static server at http://localhost:8080
```

Open `http://localhost:8080` in a modern browser (Chrome or Edge recommended).

Use `npm run build:css` to regenerate `css/output.css` after changing Tailwind classes.

## Testing

```bash
npm test             # parsing / detection / generator / CSV logic + IndexedDB layer
npm run test:pipeline # end-to-end pipeline on a generated sample PDF (text + OCR)
npm run test:acceptance  # full headless-browser test: import 38, OCR, save, edit,
                         # seed settings, print, CSV, offline reload
npm run test:all     # logic + db + pipeline (fast suite)
```

Sample files for testing are generated with `npm run samples` into `dev/output/`.

## CSV export format

- UTF-8 with BOM so the file opens correctly in Excel.
- Exact header row required by the management system (23 columns):

```
S/N,Student Name,Admission Number,Class,Level,Session,Gender,Date of Birth,Religion,State of Origin,LGA,Home Address,Guardian Full Name,Relationship,Guardian Phone Number,Guardian Email,Guardian Address,Blood Group,Genotype,Allergies / Special Needs,Previous School Name,Reason for Leaving,Phone Number
```

- Missing values are exported as `NA`. Other Name is the exception: it exports blank when there is no middle name.
- Export is blocked if any student fails validation (missing name or class) until it is fixed.

## Data model

Each record is a full student information sheet:

| Field | Default |
| --- | --- |
| Student name, Class, Level, Session | extracted / generated (`2025/2026`) |
| Gender | guessed from name (editable) |
| Other Name | blank (only filled when a middle name exists) |
| Date of Birth, State, LGA, Addresses, Guardian, Admission Number, Blood Group, Genotype, Allergies, Previous School | `NA` |
| Religion | `Islam` |
| Phone Number | `08012345678` |

## Offline usage

The service worker precaches the app shell, vendored libraries, and the OCR language data on first load. After that the app — including PDF import and OCR — works with the network disabled.

## Notes

- OCR runs in English only. Hausa (`hau`) was requested but is not available in the official Tesseract language repositories.
- All data stays in the browser. Clearing browser data wipes the records; use **Settings → Clear all data** to reset intentionally.
