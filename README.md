# Digital Property Catalog · נדל״ן גרמניה

View-only React + Vite catalog that reads property data from a published Google Sheet.
Three languages (HE / EN / RU), card + table views, filters, sort, lightbox gallery,
and an embedded Google Map per property.

Live: https://benshager.github.io/nadlan-de/

## Local development

```bash
npm install
cp .env.example .env       # fill in the two VITE_ vars below
npm run dev                # http://localhost:5173/nadlan-de/
```

### Environment variables

| Var | Purpose |
| --- | --- |
| `VITE_SHEET_CSV_URL` | Published-to-web CSV URL of the property sheet. In Google Sheets: **File → Share → Publish to web → Entire Document → CSV**, copy the link. |
| `VITE_GOOGLE_MAPS_API_KEY` | Maps Embed API key — used by the property location iframe inside each card. The card hides the map block when this is empty. |

## Tests

```bash
npm run test       # watch mode
npm run test:run   # one-shot (used by CI)
```

The data layer (`src/utils/dataParser.js`, `src/utils/format.js`) is unit-tested with
Vitest + jsdom. Tests cover empty-row filtering, multilingual column mapping, gallery
splitting, id normalization, and string-number sort safety ("85,000" sorts as 85000,
not lexically).

## Production build

```bash
npm run build      # outputs dist/ with base path /nadlan-de/
npm run preview    # serve the build locally to verify
```

## Sheet schema

The sheet is **transposed Hebrew-labeled**: each property is a **column**, and
Hebrew row labels in column A name the fields. See [CLAUDE.md](./CLAUDE.md) §2
for the full layout and field-mapping table. Short version:

- Row 2 holds the property code (e.g. `D2`, `V8`, `B1a`). Columns whose row-2
  cell is empty or non-code are ignored — that's how the trailing right-side
  label column is dropped.
- Hebrew row labels in column A (`שם פרויקט`, `כתובת`, `עיר`, `סוג נכס`,
  `סכום הנכס באירו`, `מחיר למ"ר`, `תשואה משכירות`, etc.) map to schema fields.
- Multilingual columns (Property_EN / Property_RU, Notes_*) are **not in this
  sheet**; the UI falls back to Hebrew for all three languages.
- `status` is derived from `עלות שיפוץ`: `"משופץ"` → `אחרי שיפוץ`, else
  `נכס לשיפוץ`.
- `category` normalizes `"וילה פרטית"` → `וילה`, and any project named with
  `מלונית` / `מסעדה` → `מסחרי`.
- `landArea` sentinels (`דירה` placed in the land-area row for apartments) are
  dropped to `""`.
- `rentalYield` `%` sign is stripped.
- `galleryImages` accepts comma- or newline-separated URLs; only `http(s)://`
  entries are kept.

Property prices may be written as `85,000` or `€85,000` — the `num()` helper
parses both for sorting/filtering.

## Deployment

GitHub Actions builds and publishes to GitHub Pages on every push to `main`
(`.github/workflows/deploy.yml`).

One-time setup in the GitHub repo:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Settings → Secrets and variables → Actions → New repository secret**, twice:
   - `VITE_SHEET_CSV_URL`
   - `VITE_GOOGLE_MAPS_API_KEY`

After that, every push to `main` runs tests → builds → deploys to
https://benshager.github.io/nadlan-de/.

## Project layout

```
src/
├── main.jsx                       React root
├── App.jsx                        layout + view switcher + loading/error
├── i18n/translations.js           T object, LangCtx, useT()
├── utils/
│   ├── constants.js               colors, CATS, STS, catCol
│   ├── format.js                  num(), getPropName, getNotes, getRenov, getTabu
│   └── dataParser.js              parseSheetRows() — pure, TDD-tested
├── hooks/useGoogleSheetsData.js   Papa.parse + parseSheetRows
└── components/
    ├── PropertyCard.jsx
    ├── TableView.jsx
    ├── Lightbox.jsx
    ├── LangSwitch.jsx
    └── CatBadge.jsx               also exports StatusBadge
```
