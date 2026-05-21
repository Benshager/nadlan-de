import { AL, DK } from '../utils/constants';

export default function LangSwitch({ lang, setLang }) {
  const langs = [
    ['he', '🇮🇱', 'עברית'],
    ['en', '🇬🇧', 'English'],
    ['ru', '🇷🇺', 'Русский'],
  ];
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {langs.map(([k, flag, label]) => (
        <button
          key={k}
          onClick={() => setLang(k)}
          style={{
            padding: '5px 12px',
            borderRadius: 7,
            border: 'none',
            cursor: 'pointer',
            background: lang === k ? AL : '#f0ebe0',
            color: lang === k ? DK : '#999',
            fontWeight: 700,
            fontSize: 12,
            fontFamily: k === 'he' ? "'Heebo'" : "'Inter'",
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          {flag} {label}
        </button>
      ))}
    </div>
  );
}
