import { translateProperty } from './propertyTranslations';

const CODE_ROW = 1;

const FIELD_BY_LABEL = {
  'שם פרויקט': 'propertyType',
  'כתובת': 'street',
  'עיר': 'city',
  'סוג נכס': 'category',
  'קישור למיקום הנכס': 'locationLink',
  'סכום הנכס באירו': 'propertyPrice',
  'עלות שיפוץ': 'renovationCost',
  'סה"כ השקעה באירו': 'totalInvestment',
  'רישום בטאבו': 'tabuRegistration',
  'מחיר למ"ר': 'pricePerSqm',
  'גודל נכס נטו - מ"ר': 'netSize',
  '*שטח אדמה - מ"ר': 'landAreaRaw',
  'כמות דירות השכרה': 'unitCount',
  'הכנסה משכירות (סטטוס נוכחי) - חודשי': 'monthlyIncomeCurrent',
  'הכנסה משכירות (סטטוס נוכחי) - שנתי': 'annualIncome',
  'תשואה משכירות': 'rentalYieldRaw',
  'הכנסה חודשית נטו - לאחר השכרה/השבחה': 'monthlyIncomeAfter',
  'סרטון': 'videoUrl',
  'תמונה ראשית': 'heroImage',
  'קטלוג תמונות': 'galleryImagesRaw',
};

const normLabel = (l) => String(l ?? '').replace(/\s+/g, ' ').trim();
const cleanText = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const isCode = (s) => /^[A-Za-z]\w*$/.test(String(s ?? '').trim());

function normalizeCategory(c) {
  const v = cleanText(c);
  if (!v) return '';
  if (v.includes('וילה')) return 'וילה';
  if (v.includes('בניין')) return 'בניין';
  if (v.includes('מסחרי') || v.includes('מלונית') || v.includes('מסעדה')) return 'מסחרי';
  if (v.includes('דירה')) return 'דירה';
  return v;
}

const numericish = (s) => /^[\d.,\s€]+$/.test(String(s ?? '').trim());

export function normalizeImageUrl(url) {
  if (!url) return '';
  const s = String(url).trim();
  if (!/^https?:\/\//i.test(s)) return '';
  const driveImg = (id) => `https://lh3.googleusercontent.com/d/${id}=w1600`;
  let m = s.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (m) return driveImg(m[1]);
  m = s.match(/drive\.google\.com\/open\?id=([^&]+)/i);
  if (m) return driveImg(m[1]);
  m = s.match(/drive\.google\.com\/(?:uc|thumbnail)\?[^#]*[?&]id=([^&]+)/i);
  if (m) return driveImg(m[1]);
  m = s.match(/drive\.google\.com\/(?:uc|thumbnail)\?id=([^&]+)/i);
  if (m) return driveImg(m[1]);
  return s;
}

function parseGallery(raw) {
  if (!raw) return [];
  return String(raw)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\//i.test(s))
    .map(normalizeImageUrl);
}

export function parseSheetRows(rows) {
  if (!Array.isArray(rows) || rows.length <= CODE_ROW) return [];

  const codeRow = rows[CODE_ROW] || [];
  const propertyColumns = [];
  for (let col = 1; col < codeRow.length; col++) {
    const code = String(codeRow[col] ?? '').trim();
    if (code && isCode(code)) propertyColumns.push({ col, code });
  }
  if (propertyColumns.length === 0) return [];

  const byLabel = {};
  for (const row of rows) {
    if (!Array.isArray(row) || row.length === 0) continue;
    const label = normLabel(row[0]);
    if (!label) continue;
    if (FIELD_BY_LABEL[label] && !byLabel[label]) byLabel[label] = row;
  }

  const cell = (label, col) => {
    const row = byLabel[label];
    return row ? cleanText(row[col]) : '';
  };

  return propertyColumns.map(({ col, code }) => {
    const propertyType = cell('שם פרויקט', col);
    const street = cell('כתובת', col);
    const city = cell('עיר', col);
    const rawCategory = cell('סוג נכס', col);
    const renovationCost = cell('עלות שיפוץ', col);
    const yieldRaw = cell('תשואה משכירות', col);
    const landRaw = cell('*שטח אדמה - מ"ר', col);
    const monthlyCurrent = cell('הכנסה משכירות (סטטוס נוכחי) - חודשי', col);
    const monthlyAfter = cell('הכנסה חודשית נטו - לאחר השכרה/השבחה', col);

    const tr = translateProperty(propertyType);

    return {
      id: `${code}-${col}`,
      code,
      propertyType,
      propertyTypeEn: tr.en,
      propertyTypeRu: tr.ru,
      category: normalizeCategory(rawCategory),
      status: renovationCost === 'משופץ' ? 'אחרי שיפוץ' : 'נכס לשיפוץ',
      street,
      city,
      netSize: cell('גודל נכס נטו - מ"ר', col),
      landArea: numericish(landRaw) ? landRaw : '',
      pricePerSqm: cell('מחיר למ"ר', col),
      propertyPrice: cell('סכום הנכס באירו', col),
      renovationCost,
      totalInvestment: cell('סה"כ השקעה באירו', col),
      tabuRegistration: cell('רישום בטאבו', col),
      rentalYield: yieldRaw.replace(/%/g, '').trim(),
      monthlyIncome: monthlyCurrent || monthlyAfter,
      annualIncome: cell('הכנסה משכירות (סטטוס נוכחי) - שנתי', col),
      unitCount: cell('כמות דירות השכרה', col),
      parking: '',
      heroImage: normalizeImageUrl(cell('תמונה ראשית', col)),
      galleryImages: parseGallery(cell('קטלוג תמונות', col)),
      videoUrl: /^https?:\/\//i.test(cell('סרטון', col)) ? cell('סרטון', col) : '',
      driveLink: '',
      notes: '',
      notesEn: '',
      notesRu: '',
    };
  });
}
