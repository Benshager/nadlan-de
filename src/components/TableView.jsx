import { Fragment, useContext, useMemo, useState } from 'react';
import { LangCtx, useT } from '../i18n/translations';
import { AM, CATS, STS } from '../utils/constants';
import { num, getPropName } from '../utils/format';
import { CatBadge, StatusBadge } from './CatBadge';
import PropertyCard from './PropertyCard';

const tS = { padding: '8px 6px', fontSize: 12, color: '#444', whiteSpace: 'nowrap' };

export default function TableView({ properties }) {
  const t = useT();
  const lang = useContext(LangCtx);
  const [filters, setFilters] = useState({
    priceMin: '',
    priceMax: '',
    city: 'all',
    yieldMin: '',
    sizeMin: '',
    cat: 'all',
    status: 'all',
  });
  const [sortKey, setSortKey] = useState('code');
  const [sortDir, setSortDir] = useState('asc');
  const [expanded, setExpanded] = useState(null);
  const cities = useMemo(
    () => [...new Set(properties.map((p) => p.city).filter(Boolean))].sort(),
    [properties],
  );

  const filtered = useMemo(() => {
    return properties
      .filter((p) => {
        const price = num(p.propertyPrice);
        if (filters.priceMin && price < num(filters.priceMin)) return false;
        if (filters.priceMax && price > num(filters.priceMax)) return false;
        if (filters.city !== 'all' && p.city !== filters.city) return false;
        if (filters.yieldMin && num(p.rentalYield) < num(filters.yieldMin)) return false;
        if (filters.sizeMin && num(p.netSize) < num(filters.sizeMin)) return false;
        if (filters.cat !== 'all' && p.category !== filters.cat) return false;
        if (filters.status !== 'all' && p.status !== filters.status) return false;
        return true;
      })
      .sort((a, b) => {
        let va, vb;
        if (sortKey === 'code') {
          va = a.code || '';
          vb = b.code || '';
        } else if (sortKey === 'price') {
          va = num(a.propertyPrice);
          vb = num(b.propertyPrice);
        } else if (sortKey === 'yield') {
          va = num(a.rentalYield);
          vb = num(b.rentalYield);
        } else if (sortKey === 'size') {
          va = num(a.netSize);
          vb = num(b.netSize);
        } else if (sortKey === 'city') {
          va = a.city || '';
          vb = b.city || '';
        } else if (sortKey === 'investment') {
          va = num(a.totalInvestment);
          vb = num(b.totalInvestment);
        } else if (sortKey === 'units') {
          va = num(a.unitCount);
          vb = num(b.unitCount);
        } else {
          va = a.code;
          vb = b.code;
        }
        if (typeof va === 'string')
          return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return sortDir === 'asc' ? va - vb : vb - va;
      });
  }, [properties, filters, sortKey, sortDir]);

  const tog = (k) => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(k);
      setSortDir('asc');
    }
  };
  const ar = (k) => (sortKey === k ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '');
  const hasF =
    filters.priceMin ||
    filters.priceMax ||
    filters.city !== 'all' ||
    filters.yieldMin ||
    filters.sizeMin ||
    filters.cat !== 'all' ||
    filters.status !== 'all';
  const clr = () =>
    setFilters({
      priceMin: '',
      priceMax: '',
      city: 'all',
      yieldMin: '',
      sizeMin: '',
      cat: 'all',
      status: 'all',
    });
  const iS = {
    padding: '7px 10px',
    background: '#fff',
    border: '1.5px solid #e0e0e0',
    borderRadius: 7,
    color: '#333',
    fontSize: 13,
    outline: 'none',
    fontFamily: lang === 'he' ? "'Heebo'" : "'Inter'",
    width: '100%',
    boxSizing: 'border-box',
  };
  const co = t.cols;
  const fi = t.filters;

  return (
    <div
      style={{
        padding: '20px 24px',
        direction: t.dir,
        fontFamily: lang === 'he' ? "'Heebo'" : "'Inter', sans-serif",
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          padding: '16px 20px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          marginBottom: 18,
          border: '1.5px solid #f0ebe0',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 15 }}>🔍</span>
            <span style={{ fontWeight: 800, fontSize: 14, color: '#333' }}>{t.filterTitle}</span>
            {hasF && (
              <span style={{ fontSize: 11, color: '#999' }}>
                ({filtered.length} {t.of} {properties.length})
              </span>
            )}
          </div>
          {hasF && (
            <button
              onClick={clr}
              style={{
                background: '#fef3cd',
                border: 'none',
                borderRadius: 6,
                padding: '4px 12px',
                color: AM,
                fontWeight: 700,
                fontSize: 11,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {t.clearFilters}
            </button>
          )}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(138px, 1fr))',
            gap: 10,
          }}
        >
          <div>
            <label
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: '#999',
                display: 'block',
                marginBottom: 2,
              }}
            >
              {fi.cat}
            </label>
            <select
              value={filters.cat}
              onChange={(e) => setFilters((f) => ({ ...f, cat: e.target.value }))}
              style={{ ...iS, cursor: 'pointer' }}
            >
              <option value="all">{t.all}</option>
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {t.cats[c]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: '#999',
                display: 'block',
                marginBottom: 2,
              }}
            >
              {fi.status}
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
              style={{ ...iS, cursor: 'pointer' }}
            >
              <option value="all">{t.all}</option>
              {STS.map((s) => (
                <option key={s} value={s}>
                  {t.statuses[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: '#999',
                display: 'block',
                marginBottom: 2,
              }}
            >
              {fi.priceMin}
            </label>
            <input
              value={filters.priceMin}
              placeholder="55,000"
              onChange={(e) => setFilters((f) => ({ ...f, priceMin: e.target.value }))}
              style={iS}
            />
          </div>
          <div>
            <label
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: '#999',
                display: 'block',
                marginBottom: 2,
              }}
            >
              {fi.priceMax}
            </label>
            <input
              value={filters.priceMax}
              placeholder="420,000"
              onChange={(e) => setFilters((f) => ({ ...f, priceMax: e.target.value }))}
              style={iS}
            />
          </div>
          <div>
            <label
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: '#999',
                display: 'block',
                marginBottom: 2,
              }}
            >
              {fi.yieldMin}
            </label>
            <input
              value={filters.yieldMin}
              placeholder="7.0"
              onChange={(e) => setFilters((f) => ({ ...f, yieldMin: e.target.value }))}
              style={iS}
            />
          </div>
          <div>
            <label
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: '#999',
                display: 'block',
                marginBottom: 2,
              }}
            >
              {fi.sizeMin}
            </label>
            <input
              value={filters.sizeMin}
              placeholder="50"
              onChange={(e) => setFilters((f) => ({ ...f, sizeMin: e.target.value }))}
              style={iS}
            />
          </div>
          <div>
            <label
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: '#999',
                display: 'block',
                marginBottom: 2,
              }}
            >
              {fi.city}
            </label>
            <select
              value={filters.city}
              onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
              style={{ ...iS, cursor: 'pointer' }}
            >
              <option value="all">{t.all}</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          border: '1.5px solid #f0ebe0',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: 'inherit' }}
          >
            <thead>
              <tr style={{ background: '#faf8f3', borderBottom: '2px solid #f0ebe0' }}>
                {[
                  ['code', co.code, 50],
                  ['', co.property, 130],
                  ['', co.category, 65],
                  ['', co.status, 70],
                  ['city', co.city, 80],
                  ['size', co.size, 55],
                  ['units', co.units, 50],
                  ['price', co.price, 80],
                  ['investment', co.investment, 80],
                  ['yield', co.yield, 60],
                  ['', co.monthly, 65],
                  ['', co.annual, 65],
                ].map(([k, l, w], i) => (
                  <th
                    key={i}
                    onClick={() => k && tog(k)}
                    style={{
                      padding: '10px 6px',
                      textAlign: t.dir === 'rtl' ? 'right' : 'left',
                      fontWeight: 700,
                      color: k ? (sortKey === k ? AM : '#666') : '#666',
                      fontSize: 11,
                      cursor: k ? 'pointer' : 'default',
                      whiteSpace: 'nowrap',
                      minWidth: w,
                      userSelect: 'none',
                    }}
                  >
                    {l}
                    {k ? ar(k) : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, idx) => (
                <Fragment key={p.id}>
                <tr
                  style={{
                    borderBottom: '1px solid #f0ebe0',
                    background:
                      expanded === p.id ? '#fef9e7' : idx % 2 === 0 ? '#fff' : '#fdfcf9',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    if (expanded !== p.id) e.currentTarget.style.background = '#fef9e7';
                  }}
                  onMouseLeave={(e) => {
                    if (expanded !== p.id)
                      e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#fdfcf9';
                  }}
                  onClick={() => setExpanded(expanded === p.id ? null : p.id)}
                >
                  <td style={tS}>
                    <span
                      style={{
                        color: AM,
                        fontWeight: 800,
                        fontSize: 11,
                        background: '#fef9e7',
                        padding: '1px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {p.code}
                    </span>
                  </td>
                  <td style={tS}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      {p.heroImage && (
                        <img
                          src={p.heroImage}
                          alt=""
                          style={{
                            width: 28,
                            height: 22,
                            objectFit: 'cover',
                            borderRadius: 3,
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <span
                        style={{
                          fontWeight: 500,
                          fontSize: 11,
                          whiteSpace: 'normal',
                          maxWidth: 120,
                          lineHeight: 1.3,
                        }}
                      >
                        {getPropName(p, lang)}
                      </span>
                    </div>
                  </td>
                  <td style={tS}>
                    <CatBadge cat={p.category} />
                  </td>
                  <td style={tS}>
                    <StatusBadge status={p.status} />
                  </td>
                  <td style={tS}>{p.city}</td>
                  <td style={tS}>{p.netSize}</td>
                  <td style={tS}>{p.unitCount}</td>
                  <td style={{ ...tS, fontWeight: 700, color: '#333' }}>
                    {p.propertyPrice ? `€${p.propertyPrice}` : '—'}
                  </td>
                  <td style={{ ...tS, fontWeight: 700, color: '#333' }}>
                    {p.totalInvestment ? `€${p.totalInvestment}` : '—'}
                  </td>
                  <td style={tS}>
                    {p.rentalYield ? (
                      <span
                        style={{
                          background:
                            num(p.rentalYield) >= 9
                              ? '#d4edda'
                              : num(p.rentalYield) >= 8
                                ? '#fff3cd'
                                : '#f0ebe0',
                          color:
                            num(p.rentalYield) >= 9
                              ? '#155724'
                              : num(p.rentalYield) >= 8
                                ? '#856404'
                                : '#666',
                          padding: '2px 6px',
                          borderRadius: 10,
                          fontWeight: 700,
                          fontSize: 11,
                        }}
                      >
                        {p.rentalYield}%
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td style={tS}>{p.monthlyIncome ? `€${p.monthlyIncome}` : '—'}</td>
                  <td style={tS}>{p.annualIncome ? `€${p.annualIncome}` : '—'}</td>
                </tr>
                {expanded === p.id && (
                  <tr style={{ background: '#fef9e7', borderBottom: '1px solid #f0ebe0' }}>
                    <td
                      colSpan={12}
                      style={{ padding: 0, background: '#fef9e7' }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'center',
                          padding: '20px 0',
                        }}
                      >
                        <PropertyCard data={p} />
                      </div>
                    </td>
                  </tr>
                )}
                </Fragment>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={12}
                    style={{ padding: 40, textAlign: 'center', color: '#ccc', fontSize: 13 }}
                  >
                    {t.noMatch}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
