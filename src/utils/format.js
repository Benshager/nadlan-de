export const num = (s) => parseFloat(String(s ?? '0').replace(/[,€]/g, '')) || 0;

export function getPropName(p, lang) {
  if (lang === 'en') return p.propertyTypeEn || p.propertyType;
  if (lang === 'ru') return p.propertyTypeRu || p.propertyType;
  return p.propertyType;
}

export function getNotes(p, lang) {
  if (lang === 'en') return p.notesEn || p.notes;
  if (lang === 'ru') return p.notesRu || p.notes;
  return p.notes;
}

export function getRenov(p, lang) {
  const v = p.renovationCost;
  if (!v) return '—';
  if (v === 'משופץ') {
    if (lang === 'en') return 'Renovated';
    if (lang === 'ru') return 'Отремонтировано';
    return v;
  }
  return v;
}

export function getTabu(p, lang) {
  const v = p.tabuRegistration;
  if (v === 'כן') {
    if (lang === 'en') return 'Yes';
    if (lang === 'ru') return 'Да';
    return v;
  }
  return v;
}
