import { describe, it, expect } from 'vitest';
import { num, getPropName, getNotes, getRenov, getTabu } from './format';

describe('num', () => {
  it('parses "85,000" as 85000', () => {
    expect(num('85,000')).toBe(85000);
  });
  it('strips euro sign: "€85,000" → 85000', () => {
    expect(num('€85,000')).toBe(85000);
  });
  it('parses decimals: "7.06" → 7.06', () => {
    expect(num('7.06')).toBe(7.06);
  });
  it('empty string → 0', () => {
    expect(num('')).toBe(0);
  });
  it('undefined → 0', () => {
    expect(num(undefined)).toBe(0);
  });
  it('null → 0', () => {
    expect(num(null)).toBe(0);
  });
  it('NaN-y values → 0', () => {
    expect(num('abc')).toBe(0);
  });
});

describe('getPropName', () => {
  const full = {
    propertyType: 'דירה',
    propertyTypeEn: 'Apartment',
    propertyTypeRu: 'Квартира',
  };

  it('returns Hebrew for lang=he', () => {
    expect(getPropName(full, 'he')).toBe('דירה');
  });
  it('returns English for lang=en', () => {
    expect(getPropName(full, 'en')).toBe('Apartment');
  });
  it('returns Russian for lang=ru', () => {
    expect(getPropName(full, 'ru')).toBe('Квартира');
  });
  it('falls back to Hebrew when English missing', () => {
    expect(getPropName({ propertyType: 'דירה' }, 'en')).toBe('דירה');
  });
  it('falls back to Hebrew when Russian missing', () => {
    expect(getPropName({ propertyType: 'דירה' }, 'ru')).toBe('דירה');
  });
});

describe('getNotes', () => {
  const full = { notes: 'הערה', notesEn: 'a note', notesRu: 'заметка' };

  it('returns Hebrew for lang=he', () => {
    expect(getNotes(full, 'he')).toBe('הערה');
  });
  it('returns English for lang=en', () => {
    expect(getNotes(full, 'en')).toBe('a note');
  });
  it('returns Russian for lang=ru', () => {
    expect(getNotes(full, 'ru')).toBe('заметка');
  });
  it('falls back to Hebrew when localized note missing', () => {
    expect(getNotes({ notes: 'הערה' }, 'en')).toBe('הערה');
  });
});

describe('getRenov', () => {
  it('translates "משופץ" → "Renovated" in English', () => {
    expect(getRenov({ renovationCost: 'משופץ' }, 'en')).toBe('Renovated');
  });
  it('translates "משופץ" → "Отремонтировано" in Russian', () => {
    expect(getRenov({ renovationCost: 'משופץ' }, 'ru')).toBe('Отремонтировано');
  });
  it('keeps "משופץ" in Hebrew', () => {
    expect(getRenov({ renovationCost: 'משופץ' }, 'he')).toBe('משופץ');
  });
  it('returns raw renovation cost when not the "renovated" sentinel', () => {
    expect(getRenov({ renovationCost: '€25,000' }, 'en')).toBe('€25,000');
  });
  it('returns "—" placeholder when empty', () => {
    expect(getRenov({ renovationCost: '' }, 'en')).toBe('—');
    expect(getRenov({ renovationCost: undefined }, 'en')).toBe('—');
  });
});

describe('getTabu', () => {
  it('translates "כן" → "Yes" in English', () => {
    expect(getTabu({ tabuRegistration: 'כן' }, 'en')).toBe('Yes');
  });
  it('translates "כן" → "Да" in Russian', () => {
    expect(getTabu({ tabuRegistration: 'כן' }, 'ru')).toBe('Да');
  });
  it('keeps "כן" in Hebrew', () => {
    expect(getTabu({ tabuRegistration: 'כן' }, 'he')).toBe('כן');
  });
  it('returns raw value when not the "yes" sentinel', () => {
    expect(getTabu({ tabuRegistration: 'לא' }, 'en')).toBe('לא');
  });
});
