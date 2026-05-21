export const PROPERTY_TRANSLATIONS = {
  'שכונה מדהימה': {
    en: 'Amazing Neighborhood',
    ru: 'Прекрасный район',
  },
  'דירת מגורים בבניין בן 5 דירות': {
    en: 'Residential Apt. in 5-Unit Building',
    ru: 'Жилая квартира в 5-квартирном доме',
  },
  'דירת מגורים': {
    en: 'Residential Apartment',
    ru: 'Жилая квартира',
  },
  '3 דירות צמוד לאשכול בתי ספר': {
    en: '3 Apartments Near School Complex',
    ru: '3 квартиры рядом со школами',
  },
  '4 דירות צמוד לאשכול בתי ספר': {
    en: '4 Apartments Near School Complex',
    ru: '4 квартиры рядом со школами',
  },
  '5 דירות צמוד לאשכול בתי ספר': {
    en: '5 Apartments Near School Complex',
    ru: '5 квартир рядом со школами',
  },
  '6 דירות צמוד לאשכול בתי ספר': {
    en: '6 Apartments Near School Complex',
    ru: '6 квартир рядом со школами',
  },
  'TINY HOUSE': {
    en: 'TINY HOUSE',
    ru: 'МИНИ-ДОМ',
  },
  'בית גדול עם אופציה ל-RBNB': {
    en: 'Large House with RBNB Option',
    ru: 'Большой дом с опцией RBNB',
  },
  'בית ממש גדול עם אופציה לRBNB': {
    en: 'Large House with RBNB Option',
    ru: 'Большой дом с опцией RBNB',
  },
  'בית 3 קומות': {
    en: '3-Story House',
    ru: '3-этажный дом',
  },
  'דירה + דופלקס': {
    en: 'Apartment + Duplex',
    ru: 'Квартира + Дуплекс',
  },
  'בניין 4-5 דירות (גן+חנות)': {
    en: '4-5 Unit Building (Garden+Shop)',
    ru: 'Здание 4-5 квартир (сад+магазин)',
  },
  'בניין 2 עם אפשרות ל-3 דירות': {
    en: '2-Unit Building, Expandable to 3',
    ru: '2 квартиры, возможно расширить до 3',
  },
  'מלונית - דירה+מסעדה+אולם+משרדים': {
    en: 'Boutique Hotel — Apt+Restaurant+Hall+Offices',
    ru: 'Мини-отель — кв.+ресторан+зал+офисы',
  },
  'בניין 3 דירות + חניה': {
    en: '3-Unit Building + Parking',
    ru: '3 квартиры + парковка',
  },
  'בניין 3 דירות משופצות': {
    en: '3 Renovated Apartments Building',
    ru: 'Здание с 3 квартирами после ремонта',
  },
  'בניין 3 דירות + קרקע לבניה': {
    en: '3-Unit Building + Building Land',
    ru: '3 квартиры + участок под застройку',
  },
  '3 דירות, 4 חניות': {
    en: '3 Apartments, 4 Parking Spaces',
    ru: '3 квартиры, 4 парковки',
  },
  '3 דירות רווחיות': {
    en: '3 Profitable Apartments',
    ru: '3 доходные квартиры',
  },
  'בניין מגורים סולידי - 5 דירות': {
    en: 'Solid Residential Building — 5 Units',
    ru: 'Солидный жилой дом — 5 квартир',
  },
  '4 דירות פרפקט רווחיות': {
    en: '4 Perfect Profitable Apartments',
    ru: '4 идеальные доходные квартиры',
  },
  '8 דירות ליד ביה״ס, מיקום מצויין': {
    en: '8 Apartments Near School, Great Location',
    ru: '8 квартир рядом со школой, отличное расположение',
  },
  'בניין 2 דירות עם אפשרות ל-3': {
    en: '2-Unit Building, Expandable to 3',
    ru: '2 квартиры, расширяемо до 3',
  },
  'בניין 2 דירות קטנות': {
    en: '2 Small Apartments Building',
    ru: 'Здание с 2 малыми квартирами',
  },
  'בניין 5 דירות': {
    en: '5-Unit Building',
    ru: 'Здание с 5 квартирами',
  },
  'בניין 3 דירות': {
    en: '3-Unit Building',
    ru: 'Здание с 3 квартирами',
  },
  'שתי דירות בבניין': {
    en: 'Two Apartments in Building',
    ru: 'Две квартиры в здании',
  },
};

export function translateProperty(he) {
  if (!he) return { en: '', ru: '' };
  const trimmed = String(he).replace(/\s+/g, ' ').trim();
  const hit = PROPERTY_TRANSLATIONS[trimmed];
  return hit ? { en: hit.en, ru: hit.ru } : { en: '', ru: '' };
}
