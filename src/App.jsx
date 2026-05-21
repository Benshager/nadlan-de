import { useState } from 'react';
import { LangCtx, T } from './i18n/translations';
import { useGoogleSheetsData } from './hooks/useGoogleSheetsData';
import { AL, DK } from './utils/constants';
import LangSwitch from './components/LangSwitch';
import PropertyCard from './components/PropertyCard';
import TableView from './components/TableView';

export default function App() {
  const [lang, setLang] = useState('he');
  const [view, setView] = useState('table');
  const { data: properties, loading, refreshing, error, reload } = useGoogleSheetsData();
  const t = T[lang];

  return (
    <LangCtx.Provider value={lang}>
      <div
        style={{
          minHeight: '100vh',
          background: '#f5f2ec',
          fontFamily: lang === 'he' ? "'Heebo', sans-serif" : "'Inter', 'Heebo', sans-serif",
          direction: t.dir,
        }}
      >
        <div
          style={{
            background: '#fff',
            padding: '12px 22px',
            borderBottom: `3px solid ${AL}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: AL,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: 8,
                color: DK,
                lineHeight: 1.1,
                textAlign: 'center',
              }}
            >
              נדל״ן
              <br />
              DE
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#333' }}>{t.title}</div>
              <div style={{ fontSize: 10, color: '#bbb' }}>
                {t.subtitle} · {properties.length} {t.props}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={reload}
              disabled={refreshing || loading}
              title="Refresh from Google Sheets"
              style={{
                padding: '5px 10px',
                borderRadius: 7,
                border: 'none',
                cursor: refreshing || loading ? 'wait' : 'pointer',
                background: '#f0ebe0',
                color: refreshing ? AL : '#666',
                fontWeight: 700,
                fontSize: 14,
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                opacity: refreshing || loading ? 0.7 : 1,
              }}
              aria-label="Refresh data"
            >
              <span
                style={{
                  display: 'inline-block',
                  animation: refreshing ? 'spin 0.8s linear infinite' : 'none',
                }}
              >
                ⟳
              </span>
            </button>
            <LangSwitch lang={lang} setLang={setLang} />
            <div style={{ width: 1, height: 24, background: '#eee', margin: '0 4px' }} />
            {[
              ['catalog', t.catalog],
              ['table', t.table],
            ].map(([v, l]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 7,
                  border: 'none',
                  cursor: 'pointer',
                  background: view === v ? AL : '#f0ebe0',
                  color: view === v ? DK : '#999',
                  fontWeight: 700,
                  fontSize: 12,
                  fontFamily: 'inherit',
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div
            style={{
              padding: 60,
              textAlign: 'center',
              color: '#999',
              fontSize: 14,
              fontFamily: 'inherit',
            }}
          >
            {t.loading}
          </div>
        ) : error ? (
          <div
            style={{
              margin: '24px auto',
              maxWidth: 720,
              padding: '18px 22px',
              background: '#fff3cd',
              color: '#856404',
              border: '1.5px solid #f0c64a',
              borderRadius: 10,
              fontSize: 13,
              fontFamily: 'inherit',
              textAlign: 'center',
            }}
          >
            ⚠️ {error}
          </div>
        ) : view === 'catalog' ? (
          <div
            style={{
              padding: '24px 18px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))',
              gap: 24,
              justifyItems: 'center',
              background: '#f0ebe0',
              minHeight: 'calc(100vh - 80px)',
            }}
          >
            {properties.map((p) => (
              <div
                key={p.id}
                style={{ transition: 'transform 0.2s' }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-3px)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
              >
                <PropertyCard data={p} />
              </div>
            ))}
          </div>
        ) : (
          <TableView properties={properties} />
        )}
      </div>
    </LangCtx.Provider>
  );
}
