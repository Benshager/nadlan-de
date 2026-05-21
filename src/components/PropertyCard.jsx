import { useContext, useState } from 'react';
import { LangCtx, useT } from '../i18n/translations';
import { AM, AL, DK } from '../utils/constants';
import { getPropName, getNotes, getRenov, getTabu } from '../utils/format';
import Lightbox from './Lightbox';
import { CatBadge, StatusBadge } from './CatBadge';

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export default function PropertyCard({ data }) {
  const t = useT();
  const lang = useContext(LangCtx);
  const [lbIdx, setLbIdx] = useState(-1);
  const allImgs = [data.heroImage, ...(data.galleryImages || [])].filter(Boolean);
  const mapQ = encodeURIComponent(`${data.street}, ${data.city}, Germany`);
  const c = t.card;
  const sq = t.sqm;

  const Row = ({ label, value, bold }) => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 0',
      }}
    >
      <span style={{ color: '#444', fontSize: 13, fontWeight: bold ? 700 : 400 }}>{label}</span>
      <span
        style={{
          color: AM,
          fontWeight: bold ? 900 : 700,
          fontSize: bold ? 15 : 14,
          direction: 'ltr',
          fontFamily: "'Heebo'",
        }}
      >
        {value || '—'}
      </span>
    </div>
  );

  const Sec = ({ children, nb }) => (
    <div style={{ padding: '2px 22px', borderBottom: nb ? 'none' : '1.5px solid #f0ebe0' }}>
      {children}
    </div>
  );

  const name = getPropName(data, lang);
  const notes = getNotes(data, lang);

  return (
    <>
      <Lightbox
        images={allImgs}
        index={lbIdx}
        onClose={() => setLbIdx(-1)}
        onNav={(d) => setLbIdx((lbIdx + d + allImgs.length) % allImgs.length)}
      />
      <div
        style={{
          direction: t.dir,
          fontFamily: lang === 'he' ? "'Heebo'" : "'Inter', 'Heebo'",
          width: 420,
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 4px 24px rgba(0,0,0,0.09)',
          background: '#fff',
        }}
      >
        <div
          style={{
            position: 'relative',
            height: 210,
            overflow: 'hidden',
            background: data.heroImage
              ? `url("${data.heroImage}") center/cover no-repeat, linear-gradient(135deg,#6fa33e,#a0c96a)`
              : 'linear-gradient(135deg,#6fa33e,#a0c96a)',
            cursor: data.heroImage ? 'pointer' : 'default',
          }}
          onClick={() => data.heroImage && setLbIdx(0)}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.55) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              display: 'flex',
              gap: 5,
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            {data.code && (
              <div
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  backdropFilter: 'blur(6px)',
                  borderRadius: 6,
                  padding: '3px 9px',
                  color: AL,
                  fontWeight: 800,
                  fontSize: 12,
                }}
              >
                {data.code}
              </div>
            )}
            <CatBadge cat={data.category} />
            <StatusBadge status={data.status} />
          </div>
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              direction: 'rtl',
            }}
          >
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
            <div style={{ color: '#fff', textAlign: lang === 'he' ? 'right' : 'left' }}>
              <div style={{ fontWeight: 900, fontSize: 12 }}>{t.brand}</div>
              <div style={{ fontSize: 7, opacity: 0.7 }}>{t.brandSub}</div>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: 48,
              [lang === 'he' ? 'right' : 'left']: 20,
              fontSize: 21,
              fontWeight: 900,
              color: AL,
              textShadow: '0 2px 14px rgba(0,0,0,0.5)',
              lineHeight: 1.15,
              maxWidth: '80%',
            }}
          >
            {name}
          </div>
          <div
            style={{ position: 'absolute', bottom: 10, [lang === 'he' ? 'right' : 'left']: 20 }}
          >
            <div
              style={{
                background: AL,
                borderRadius: 16,
                padding: '3px 12px 3px 8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={DK} strokeWidth="2.5">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: DK,
                  direction: 'ltr',
                  lineHeight: 1.3,
                }}
              >
                {data.street}
                <br />
                <b>{data.city}</b>
              </span>
            </div>
          </div>
        </div>

        <Sec>
          <Row label={c.netSize} value={data.netSize ? `${data.netSize} ${sq}` : ''} />
          {data.landArea && <Row label={c.landArea} value={`${data.landArea} ${sq}`} />}
          <Row label={c.pricePerSqm} value={data.pricePerSqm ? `€${data.pricePerSqm}` : ''} />
        </Sec>
        <Sec>
          <Row label={c.propertyPrice} value={data.propertyPrice ? `€${data.propertyPrice}` : ''} />
          <Row label={c.renovationCost} value={getRenov(data, lang)} />
          <Row
            label={c.totalInvestment}
            value={data.totalInvestment ? `€${data.totalInvestment}` : ''}
            bold
          />
          <Row label={c.tabuRegistration} value={getTabu(data, lang)} />
        </Sec>
        <Sec>
          {data.rentalYield && <Row label={c.rentalYield} value={`${data.rentalYield}%`} />}
          {data.monthlyIncome && <Row label={c.monthlyIncome} value={`€${data.monthlyIncome}`} />}
          {data.annualIncome && <Row label={c.annualIncome} value={`€${data.annualIncome}`} />}
        </Sec>
        <Sec nb>
          <Row label={c.unitCount} value={data.unitCount} />
          {data.parking && <Row label={c.parking} value={data.parking} />}
        </Sec>

        {notes && (
          <div
            style={{
              padding: '10px 22px',
              background: '#fefcf5',
              borderTop: '1.5px solid #f0ebe0',
              fontSize: 12,
              color: '#666',
              lineHeight: 1.6,
            }}
          >
            💬 {notes}
          </div>
        )}

        {data.city && MAPS_KEY && (
          <div style={{ borderTop: '1.5px solid #f0ebe0' }}>
            <div
              style={{
                padding: '7px 22px 3px',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                background: '#faf8f3',
              }}
            >
              <span style={{ fontSize: 12 }}>📍</span>
              <span style={{ color: AM, fontWeight: 700, fontSize: 11 }}>{c.mapTitle}</span>
            </div>
            <iframe
              title="map"
              width="100%"
              height="140"
              style={{ border: 0, display: 'block' }}
              loading="lazy"
              allowFullScreen
              src={`https://www.google.com/maps/embed/v1/place?key=${MAPS_KEY}&q=${mapQ}&zoom=14`}
            />
          </div>
        )}

        {(data.videoUrl || data.driveLink) && (
          <div
            style={{
              display: 'flex',
              gap: 6,
              padding: '10px 22px',
              background: '#faf8f3',
              borderTop: '1.5px solid #f0ebe0',
            }}
          >
            {data.videoUrl && (
              <a
                href={data.videoUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  padding: '8px 0',
                  borderRadius: 7,
                  background: '#fff',
                  border: `1.5px solid ${AM}`,
                  color: AM,
                  fontWeight: 600,
                  fontSize: 11,
                  textDecoration: 'none',
                  fontFamily: "'Heebo'",
                }}
              >
                {c.video}
              </a>
            )}
            {data.driveLink && (
              <a
                href={data.driveLink}
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  padding: '8px 0',
                  borderRadius: 7,
                  background: '#fff',
                  border: `1.5px solid ${AM}`,
                  color: AM,
                  fontWeight: 600,
                  fontSize: 11,
                  textDecoration: 'none',
                  fontFamily: "'Heebo'",
                }}
              >
                {c.drive}
              </a>
            )}
          </div>
        )}

        <div
          style={{
            background: DK,
            padding: '10px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            direction: 'ltr',
          }}
        >
          {[
            ['📞', '+972 54 751 3157'],
            ['✉️', 'ben@gnss.co.il'],
            ['🌐', 'nadlan-germany.co.il'],
          ].map(([ic, tx], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <span style={{ fontSize: 11 }}>{ic}</span>
              <span style={{ color: '#ccc', fontSize: 10 }}>{tx}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
