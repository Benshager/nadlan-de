import { useEffect, useState } from 'react';

export default function Lightbox({ images, index, onClose, onNav }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [index, images]);

  if (index < 0) return null;
  const src = images[index];

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.92)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {failed ? (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            color: '#fff',
            fontSize: 14,
            padding: '20px 28px',
            background: 'rgba(255,255,255,0.08)',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.15)',
            maxWidth: '80vw',
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          ⚠️ Image failed to load.
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 8, wordBreak: 'break-all' }}>
            {src}
          </div>
          <div style={{ fontSize: 11, opacity: 0.6, marginTop: 6 }}>
            If this is a Google Drive link, make sure the file is shared with “Anyone with the link”.
          </div>
        </div>
      ) : (
        <img
          key={src}
          src={src}
          alt=""
          onError={() => setFailed(true)}
          style={{ maxWidth: '88vw', maxHeight: '82vh', borderRadius: 8 }}
        />
      )}
      {images.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNav(-1);
            }}
            style={{
              position: 'absolute',
              left: 20,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(255,255,255,0.15)',
              border: 'none',
              color: '#fff',
              fontSize: 32,
              width: 48,
              height: 48,
              borderRadius: '50%',
              cursor: 'pointer',
            }}
          >
            ‹
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNav(1);
            }}
            style={{
              position: 'absolute',
              right: 20,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(255,255,255,0.15)',
              border: 'none',
              color: '#fff',
              fontSize: 32,
              width: 48,
              height: 48,
              borderRadius: '50%',
              cursor: 'pointer',
            }}
          >
            ›
          </button>
        </>
      )}
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 18,
          right: 24,
          background: 'none',
          border: 'none',
          color: '#fff',
          fontSize: 28,
          cursor: 'pointer',
        }}
      >
        ✕
      </button>
    </div>
  );
}
