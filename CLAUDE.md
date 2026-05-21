# Digital Property Catalog — Project Baseline

A **view-only** React + Vite app that renders a German real-estate catalog from a
Google Sheet (Published-to-web or shared-with-link CSV). Three languages
(HE / EN / RU), card + table views, filters, sort, lightbox, embedded Google Map
per property. Deploys to GitHub Pages at
https://benshager.github.io/nadlan-de/.

## 1. Tech stack

| Concern | Choice |
| --- | --- |
| Framework | React 18 + Vite 5 |
| Styling | Inline styles (preserved from the source component) |
| Data source | Google Sheets, fetched as CSV at runtime |
| CSV parser | [PapaParse](https://www.papaparse.com/) |
| Tests | Vitest + jsdom + @testing-library/react |
| Deploy | GitHub Pages via GitHub Actions |

## 2. Google Sheet layout (current — transposed)

This project uses a **transposed Hebrew-labeled** sheet: each property occupies a
**column**, and Hebrew row labels in **column A** name the fields. The trailing
column may mirror the labels as a right-side header — it's ignored by the parser.

```
                 Col A (label)              | Col B (D2)    | Col C (V8)   | …
Row 1            State                      | Bavaria       | Bavaria      | …
Row 2            (blank)                    | D2            | V8           | …   ← property code
Row 3            שם פרויקט                   | …project name | …            | …
Row 4            כתובת                      | Sommermühlweg | Hermann-Löns | …
Row 7            עיר                        | Selb          | Helmbrechts  | …
Row 8            סוג נכס                     | דירה          | וילה פרטית   | …
Row 10           סכום הנכס באירו              | 85,000        | 55,000       | …
Row 11           עלות שיפוץ                  | משופץ          | משופץ         | …
Row 12           סה"כ השקעה באירו             | 85,000        | 55,000       | …
Row 13           רישום בטאבו                  | כן            | כן           | …
Row 14           מחיר למ"ר                   | 1308          | 1078         | …
Row 15           גודל נכס נטו - מ"ר          | 65            | 51           | …
Row 16           *שטח אדמה - מ"ר             | דירה (N/A)    | 80           | …
Row 17           כמות דירות השכרה             | 1             | 1            | …
Row 18           הכנסה משכירות … חודשי        | (often blank) | …            | …
Row 19           הכנסה משכירות … שנתי         | 6,000         | 6,000        | …
Row 20           תשואה משכירות                | 7.06%         | 10.91%       | …
Row 21           הכנסה חודשית נטו לאחר השבחה  | 500           | 450          | …
Row 22           סרטון                       | url or name   | …            | …
Row 23           תמונה ראשית                  | https://…     | …            | …
Row 24           קטלוג תמונות                 | url1, url2    | …            | …
```

Property columns are discovered by scanning **row 2** for cells that look like a
property code (letter + digits + optional suffix, e.g. `D2`, `V8`, `B1a`).
Cells in row 2 that are empty or don't match the code pattern (including the
trailing right-side label column) are skipped.

### Field mapping

| Sheet row label (col A) | Parser output field | Notes |
| --- | --- | --- |
| (row 2, no label) | `code` | property code: D2 / V8 / B1 / B1a / … |
| `שם פרויקט` | `propertyType` | Hebrew title. `propertyTypeEn/Ru` are left empty → UI falls back to HE. |
| `כתובת` | `street` | Whitespace collapsed. |
| `עיר` | `city` | |
| `סוג נכס` | `category` | Normalized: `וילה פרטית → וילה`, `מלונית / מסעדה → מסחרי`. |
| `סכום הנכס באירו` | `propertyPrice` | Raw string (`"85,000"`) for display; `num()` parses for sort. |
| `עלות שיפוץ` | `renovationCost` | Drives derived `status`. |
| `סה"כ השקעה באירו` | `totalInvestment` | |
| `רישום בטאבו` | `tabuRegistration` | |
| `מחיר למ"ר` | `pricePerSqm` | |
| `גודל נכס נטו - מ"ר` | `netSize` | |
| `*שטח אדמה - מ"ר` | `landArea` | Non-numeric sentinels (e.g. `דירה` for apartments) are dropped to `""`. |
| `כמות דירות השכרה` | `unitCount` | |
| `הכנסה משכירות (סטטוס נוכחי) - חודשי` | `monthlyIncome` (primary) | Falls back to row 21 when blank. |
| `הכנסה משכירות (סטטוס נוכחי) - שנתי` | `annualIncome` | |
| `תשואה משכירות` | `rentalYield` | `%` stripped. |
| `הכנסה חודשית נטו - לאחר השכרה/השבחה` | `monthlyIncome` (fallback) | Used only when current monthly is blank. |
| `סרטון` | `videoUrl` | Kept only when value is an `http(s)://` URL. Bare filenames are dropped. |
| `תמונה ראשית` | `heroImage` | |
| `קטלוג תמונות` | `galleryImages` | Comma- or newline-separated; only `http(s)://` entries kept. |

### Derived fields (not in the sheet)

| Field | How |
| --- | --- |
| `id` | `${code}-${columnIndex}` — unique even when codes are duplicated. |
| `status` | `renovationCost === 'משופץ'` → `'אחרי שיפוץ'`, else `'נכס לשיפוץ'`. |
| `propertyTypeEn`, `propertyTypeRu` | Always `''`. UI's `getPropName(p, lang)` falls back to Hebrew. |
| `notes`, `notesEn`, `notesRu` | Always `''` (sheet has no notes column today). |
| `parking`, `driveLink` | Always `''`. |

### Publishing the sheet

Either approach works:

- **Share → "Anyone with the link" (Viewer)** — the parser uses the export-CSV
  URL, e.g.
  `https://docs.google.com/spreadsheets/d/<ID>/export?format=csv&gid=0`.
- **File → Share → Publish to web → Entire Document → CSV** — copy the
  `…/pub?output=csv` URL.

Either URL goes into `.env` as `VITE_SHEET_CSV_URL` (and as a GitHub Actions
secret for CI).

## 3. Code architecture

```
src/
├── main.jsx                       React root + font loader
├── App.jsx                        layout + view switcher + loading/error states
├── i18n/translations.js           T object, LangCtx, useT()
├── utils/
│   ├── constants.js               colors, CATS, STS, catCol
│   ├── format.js                  num(), getPropName, getNotes, getRenov, getTabu
│   └── dataParser.js              parseSheetRows() — transposed-layout parser, pure
├── hooks/
│   └── useGoogleSheetsData.js     Papa.parse({ header: false }) → parseSheetRows
└── components/
    ├── PropertyCard.jsx           hides map block when VITE_GOOGLE_MAPS_API_KEY missing
    ├── TableView.jsx              filters, sort, expandable rows
    ├── Lightbox.jsx
    ├── LangSwitch.jsx
    └── CatBadge.jsx               also exports StatusBadge
```

The hook:

```js
import Papa from 'papaparse';
import { useEffect, useState } from 'react';
import { parseSheetRows } from '../utils/dataParser';

const SHEET_CSV_URL = import.meta.env.VITE_SHEET_CSV_URL || '';

export function useGoogleSheetsData() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!SHEET_CSV_URL) {
      setError('VITE_SHEET_CSV_URL is not configured');
      setLoading(false);
      return;
    }
    Papa.parse(SHEET_CSV_URL, {
      download: true,
      header: false,
      complete: (r) => {
        setData(parseSheetRows(r.data));
        setLoading(false);
      },
      error: (e) => {
        setError(e.message || 'Failed to load sheet');
        setLoading(false);
      },
    });
  }, []);

  return { data, loading, error };
}
```

## 4. TDD coverage

`src/utils/dataParser.test.js` exercises the transposed layout end-to-end:

- empty / invalid input
- property-column discovery via the code row (D2, V8, B1a, …)
- trailing label-sentinel column ignored
- duplicate codes get unique `id`s (`${code}-${col}`)
- Hebrew label → schema field mapping (all 20 labels)
- `rentalYield` `%` stripped
- `status` derived from `renovationCost`
- category normalization (`וילה פרטית` → `וילה`, hotel/restaurant project → `מסחרי`)
- `landArea` sentinels (`דירה`) dropped to `""`
- `monthlyIncome` fallback from row-18 → row-21
- gallery filters non-URL text
- `videoUrl` accepted only when http(s)
- multilingual fields left empty (UI fallback)
- string-number sort safety (`"85,000"` sorts as 85000 via `num()`)

`src/utils/format.test.js` covers `num`, `getPropName`, `getNotes`, `getRenov`, `getTabu`.

## 5. Environment variables

| Var | Required | Purpose |
| --- | --- | --- |
| `VITE_SHEET_CSV_URL` | yes | Published CSV URL of the property sheet. |
| `VITE_GOOGLE_MAPS_API_KEY` | optional | Maps Embed key for the per-card map iframe. Map block hides when empty. |

`.env` locally; matching repo secrets in GitHub → Settings → Secrets and
variables → Actions for CI.

## 6. Deployment

`.github/workflows/deploy.yml` on push to `main`:

1. `npm ci`
2. `npm run test:run`
3. `npm run build` (with the two `VITE_*` secrets in env)
4. Uploads `dist/` via `actions/upload-pages-artifact@v3`
5. Publishes via `actions/deploy-pages@v4`

Vite `base: '/nadlan-de/'` so assets resolve under the GitHub Pages subpath.

One-time GitHub repo setup: **Settings → Pages → Source: GitHub Actions**, then
add the two secrets named above.
