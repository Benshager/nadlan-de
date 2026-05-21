import { describe, it, expect } from 'vitest';
import { parseSheetRows, normalizeImageUrl } from './dataParser';
import { num } from './format';

const sample = [
  ['State', 'Bavaria', 'Bavaria', 'Bavaria', 'State'],
  ['', 'D2', 'V1', 'B1', ''],
  ['שם פרויקט', 'דירה יפה', 'וילה גדולה', 'בניין 3 דירות', 'שם פרויקט'],
  ['כתובת', 'Sommermühlweg 33', 'Gartenstraße 17', 'Bibersbacher 7', 'כתובת'],
  ['עיר', 'Selb', 'Hohenberg', 'Wunsiedel', 'עיר'],
  ['סוג נכס', 'דירה', 'וילה פרטית', 'בניין', 'סוג נכס'],
  ['סכום הנכס באירו', '85,000', '99,000', '420,000', 'סכום הנכס באירו'],
  ['עלות שיפוץ', 'משופץ', '25000', 'משופץ', 'עלות שיפוץ'],
  ['סה"כ השקעה באירו', '85,000', '124,000', '420,000', 'סה"כ השקעה באירו'],
  ['רישום בטאבו', 'כן', 'כן', 'כן', 'רישום בטאבו'],
  ['מחיר למ"ר', '1308', '468', '680', 'מחיר למ"ר'],
  ['גודל נכס נטו - מ"ר', '65', '265', '618', 'גודל נכס נטו - מ"ר'],
  ['*שטח אדמה - מ"ר', 'דירה', '510', '1,018', '*שטח אדמה - מ"ר'],
  ['כמות דירות השכרה', '1', '1', '8', 'כמות דירות השכרה'],
  ['הכנסה משכירות (סטטוס נוכחי) - חודשי', '', '', '4,500', 'הכנסה משכירות (סטטוס נוכחי) - חודשי'],
  ['הכנסה משכירות (סטטוס נוכחי) - שנתי', '6,000', '6,000', '54,000', 'הכנסה משכירות (סטטוס נוכחי) - שנתי'],
  ['תשואה משכירות', '7.06%', '4.84%', '12.86%', 'תשואה משכירות'],
  ['הכנסה חודשית נטו - לאחר השכרה/השבחה', '500', '850', '', 'הכנסה חודשית נטו - לאחר השכרה/השבחה'],
  ['סרטון', 'D2.mp4', 'https://example.com/v1.mp4', '', 'סרטון'],
  ['תמונה ראשית', 'https://x.com/d2.jpg', 'https://x.com/v1.jpg', '', 'תמונה ראשית'],
  ['קטלוג תמונות', 'https://x.com/d2-1.jpg, https://x.com/d2-2.jpg', '', '', 'קטלוג תמונות'],
];

describe('parseSheetRows — transposed Hebrew sheet layout', () => {
  describe('empty / invalid input', () => {
    it('returns [] for null', () => {
      expect(parseSheetRows(null)).toEqual([]);
    });
    it('returns [] for []', () => {
      expect(parseSheetRows([])).toEqual([]);
    });
    it('returns [] when no property column has a code', () => {
      expect(
        parseSheetRows([
          ['State', '', '', ''],
          ['', '', '', ''],
          ['שם פרויקט', 'a', 'b', 'c'],
        ]),
      ).toEqual([]);
    });
  });

  describe('property column discovery', () => {
    it('produces one entry per coded column, skipping label sentinels', () => {
      const out = parseSheetRows(sample);
      expect(out).toHaveLength(3);
      expect(out.map((p) => p.code)).toEqual(['D2', 'V1', 'B1']);
    });

    it('rejects columns whose row-2 cell is not a code (e.g., empty trailing column)', () => {
      const out = parseSheetRows(sample);
      // The trailing 'State' column (col 4) has empty code → excluded.
      expect(out.every((p) => p.code !== '')).toBe(true);
    });

    it('produces unique ids even when codes are duplicated across columns', () => {
      const dup = [
        ['State', 'Bavaria', 'Bavaria'],
        ['', 'D9', 'D9'],
        ['שם פרויקט', 'A', 'B'],
      ];
      const out = parseSheetRows(dup);
      expect(out).toHaveLength(2);
      expect(out[0].id).not.toBe(out[1].id);
      expect(out[0].code).toBe('D9');
      expect(out[1].code).toBe('D9');
    });

    it('id is always a string', () => {
      const [d2] = parseSheetRows(sample);
      expect(typeof d2.id).toBe('string');
    });
  });

  describe('Hebrew label → field mapping', () => {
    it('maps שם פרויקט / כתובת / עיר', () => {
      const [d2] = parseSheetRows(sample);
      expect(d2.propertyType).toBe('דירה יפה');
      expect(d2.street).toBe('Sommermühlweg 33');
      expect(d2.city).toBe('Selb');
    });

    it('maps prices, investment, tabu, sqm, units', () => {
      const [d2] = parseSheetRows(sample);
      expect(d2.propertyPrice).toBe('85,000');
      expect(d2.totalInvestment).toBe('85,000');
      expect(d2.tabuRegistration).toBe('כן');
      expect(d2.pricePerSqm).toBe('1308');
      expect(d2.netSize).toBe('65');
      expect(d2.unitCount).toBe('1');
      expect(d2.annualIncome).toBe('6,000');
    });
  });

  describe('derived fields', () => {
    it('strips % from rentalYield', () => {
      const [d2, v1, b1] = parseSheetRows(sample);
      expect(d2.rentalYield).toBe('7.06');
      expect(v1.rentalYield).toBe('4.84');
      expect(b1.rentalYield).toBe('12.86');
    });

    it('derives status from renovationCost ("משופץ" → אחרי שיפוץ, else נכס לשיפוץ)', () => {
      const [d2, v1, b1] = parseSheetRows(sample);
      expect(d2.status).toBe('אחרי שיפוץ');
      expect(v1.status).toBe('נכס לשיפוץ');
      expect(b1.status).toBe('אחרי שיפוץ');
    });

    it('normalizes "וילה פרטית" → "וילה"', () => {
      const [, v1] = parseSheetRows(sample);
      expect(v1.category).toBe('וילה');
    });

    it('preserves "דירה" / "בניין" / "מסחרי" untouched', () => {
      const [d2, , b1] = parseSheetRows(sample);
      expect(d2.category).toBe('דירה');
      expect(b1.category).toBe('בניין');
    });

    it('classifies hotel/restaurant project names as "מסחרי"', () => {
      const [hotel] = parseSheetRows([
        ['State', 'Bavaria'],
        ['', 'B1c'],
        ['שם פרויקט', 'x'],
        ['סוג נכס', 'מלונית - דירה+מסעדה+אולם'],
      ]);
      expect(hotel.category).toBe('מסחרי');
    });

    it('rejects non-numeric landArea sentinels like "דירה"', () => {
      const [d2, v1, b1] = parseSheetRows(sample);
      expect(d2.landArea).toBe('');
      expect(v1.landArea).toBe('510');
      expect(b1.landArea).toBe('1,018');
    });

    it('falls back from blank "current monthly" to "after improvement" monthly', () => {
      const [d2, v1, b1] = parseSheetRows(sample);
      expect(d2.monthlyIncome).toBe('500'); // fallback
      expect(v1.monthlyIncome).toBe('850'); // fallback
      expect(b1.monthlyIncome).toBe('4,500'); // current present
    });
  });

  describe('multimedia fields', () => {
    it('parses comma-separated gallery URLs, ignoring whitespace', () => {
      const [d2] = parseSheetRows(sample);
      expect(d2.galleryImages).toEqual([
        'https://x.com/d2-1.jpg',
        'https://x.com/d2-2.jpg',
      ]);
    });

    it('filters non-URL gallery entries (sheet has mixed text + links)', () => {
      const [p] = parseSheetRows([
        ['State', 'Bavaria'],
        ['', 'X1'],
        ['שם פרויקט', 'x'],
        ['קטלוג תמונות', 'not a url, https://valid.com/a.jpg, more text'],
      ]);
      expect(p.galleryImages).toEqual(['https://valid.com/a.jpg']);
    });

    it('keeps videoUrl only when it is an http(s) URL — drops bare filenames like "D2.mp4"', () => {
      const [d2, v1, b1] = parseSheetRows(sample);
      expect(d2.videoUrl).toBe('');
      expect(v1.videoUrl).toBe('https://example.com/v1.mp4');
      expect(b1.videoUrl).toBe('');
    });

    it('keeps heroImage only when it is an http(s) URL — drops junk like "Selb\\tGutenbergstraße 4"', () => {
      const [p] = parseSheetRows([
        ['State', 'Bavaria', 'Bavaria'],
        ['', 'D4', 'X1'],
        ['שם פרויקט', 'a', 'b'],
        ['תמונה ראשית', 'Selb\tGutenbergstraße 4', 'https://x.com/x.jpg'],
      ]);
      expect(p.heroImage).toBe('');
      const [, p2] = parseSheetRows([
        ['State', 'Bavaria', 'Bavaria'],
        ['', 'D4', 'X1'],
        ['שם פרויקט', 'a', 'b'],
        ['תמונה ראשית', 'Selb\tGutenbergstraße 4', 'https://x.com/x.jpg'],
      ]);
      expect(p2.heroImage).toBe('https://x.com/x.jpg');
    });
  });

  describe('language fields', () => {
    it('leaves propertyTypeEn/propertyTypeRu empty for unknown HE names (UI falls back to HE)', () => {
      const [d2] = parseSheetRows(sample);
      expect(d2.propertyType).toBe('דירה יפה');
      expect(d2.propertyTypeEn).toBe('');
      expect(d2.propertyTypeRu).toBe('');
    });

    it('notes* stay empty (sheet has no notes column)', () => {
      const [d2] = parseSheetRows(sample);
      expect(d2.notes).toBe('');
      expect(d2.notesEn).toBe('');
      expect(d2.notesRu).toBe('');
    });

    it('populates propertyTypeEn/Ru from the .bak translation dictionary on exact match', () => {
      const [p] = parseSheetRows([
        ['State', 'Bavaria'],
        ['', 'D2'],
        ['שם פרויקט', 'שכונה מדהימה'],
      ]);
      expect(p.propertyType).toBe('שכונה מדהימה');
      expect(p.propertyTypeEn).toBe('Amazing Neighborhood');
      expect(p.propertyTypeRu).toBe('Прекрасный район');
    });

    it('translates the sheet variant "בית ממש גדול עם אופציה לRBNB" the same as the .bak canonical name', () => {
      const [p] = parseSheetRows([
        ['State', 'Bavaria'],
        ['', 'V9'],
        ['שם פרויקט', 'בית ממש גדול עם אופציה לRBNB'],
      ]);
      expect(p.propertyTypeEn).toBe('Large House with RBNB Option');
      expect(p.propertyTypeRu).toBe('Большой дом с опцией RBNB');
    });

    it('keeps the HE name intact even when translation is found', () => {
      const [p] = parseSheetRows([
        ['State', 'Bavaria'],
        ['', 'D8'],
        ['שם פרויקט', '3 דירות צמוד לאשכול בתי ספר'],
      ]);
      expect(p.propertyType).toBe('3 דירות צמוד לאשכול בתי ספר');
      expect(p.propertyTypeEn).toBe('3 Apartments Near School Complex');
    });
  });

  describe('image URL normalization', () => {
    it('returns "" for empty / non-URL strings', () => {
      expect(normalizeImageUrl('')).toBe('');
      expect(normalizeImageUrl(undefined)).toBe('');
      expect(normalizeImageUrl('Selb Gutenbergstraße 4')).toBe('');
    });

    it('passes through plain http(s) image URLs', () => {
      expect(normalizeImageUrl('https://example.com/a.jpg')).toBe(
        'https://example.com/a.jpg',
      );
    });

    it('transforms Drive file/d/<ID>/view share URLs → thumbnail endpoint', () => {
      expect(
        normalizeImageUrl('https://drive.google.com/file/d/1AbCdef_123/view?usp=sharing'),
      ).toBe('https://lh3.googleusercontent.com/d/1AbCdef_123=w1600');
    });

    it('transforms Drive open?id=<ID> URLs', () => {
      expect(
        normalizeImageUrl('https://drive.google.com/open?id=1AbCdef_123'),
      ).toBe('https://lh3.googleusercontent.com/d/1AbCdef_123=w1600');
    });

    it('transforms the legacy uc?id=<ID> form', () => {
      expect(
        normalizeImageUrl('https://drive.google.com/uc?id=XYZ&export=view'),
      ).toBe('https://lh3.googleusercontent.com/d/XYZ=w1600');
      expect(
        normalizeImageUrl('https://drive.google.com/uc?export=view&id=XYZ'),
      ).toBe('https://lh3.googleusercontent.com/d/XYZ=w1600');
    });

    it('applies the transform to heroImage in parser output', () => {
      const [p] = parseSheetRows([
        ['State', 'Bavaria'],
        ['', 'D2'],
        ['שם פרויקט', 'x'],
        ['תמונה ראשית', 'https://drive.google.com/file/d/XYZ/view'],
      ]);
      expect(p.heroImage).toBe(
        'https://lh3.googleusercontent.com/d/XYZ=w1600',
      );
    });

    it('applies the transform to each galleryImages entry', () => {
      const [p] = parseSheetRows([
        ['State', 'Bavaria'],
        ['', 'D2'],
        ['שם פרויקט', 'x'],
        [
          'קטלוג תמונות',
          'https://drive.google.com/file/d/A/view, https://example.com/b.jpg',
        ],
      ]);
      expect(p.galleryImages).toEqual([
        'https://lh3.googleusercontent.com/d/A=w1600',
        'https://example.com/b.jpg',
      ]);
    });
  });

  describe('string-number sort safety (integration with num)', () => {
    it('sorts propertyPrice numerically via num(), not lexically', () => {
      const out = parseSheetRows(sample);
      const sorted = [...out].sort(
        (a, b) => num(a.propertyPrice) - num(b.propertyPrice),
      );
      expect(sorted.map((r) => num(r.propertyPrice))).toEqual([
        85000, 99000, 420000,
      ]);
    });
  });
});
