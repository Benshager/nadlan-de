import { useT } from '../i18n/translations';
import { catCol } from '../utils/constants';

export function CatBadge({ cat }) {
  const t = useT();
  const [bg, fg] = catCol[cat] || ['#f0ebe0', '#666'];
  return (
    <span
      style={{
        background: bg,
        color: fg,
        padding: '2px 9px',
        borderRadius: 10,
        fontWeight: 700,
        fontSize: 10.5,
        whiteSpace: 'nowrap',
      }}
    >
      {t.cats[cat] || cat}
    </span>
  );
}

export function StatusBadge({ status }) {
  const t = useT();
  return (
    <span
      style={{
        background: status === 'נכס לשיפוץ' ? '#fff3cd' : '#d4edda',
        color: status === 'נכס לשיפוץ' ? '#856404' : '#155724',
        padding: '2px 9px',
        borderRadius: 10,
        fontWeight: 700,
        fontSize: 10.5,
        whiteSpace: 'nowrap',
      }}
    >
      {t.statuses[status] || status}
    </span>
  );
}
