import Papa from 'papaparse';
import { useCallback, useEffect, useRef, useState } from 'react';
import { parseSheetRows } from '../utils/dataParser';

const SHEET_CSV_URL = import.meta.env.VITE_SHEET_CSV_URL || '';
const VISIBILITY_DEBOUNCE_MS = 5000;

function withCacheBuster(url) {
  if (!url) return '';
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}_=${Date.now()}`;
}

export function useGoogleSheetsData() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  const hasLoadedRef = useRef(false);
  const lastFetchRef = useRef(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!SHEET_CSV_URL) {
      setError('VITE_SHEET_CSV_URL is not configured');
      setLoading(false);
      return;
    }
    if (hasLoadedRef.current) setRefreshing(true);
    else setLoading(true);
    setError(null);
    lastFetchRef.current = Date.now();

    Papa.parse(withCacheBuster(SHEET_CSV_URL), {
      download: true,
      header: false,
      complete: (results) => {
        setData(parseSheetRows(results.data));
        setLoading(false);
        setRefreshing(false);
        hasLoadedRef.current = true;
      },
      error: (err) => {
        setError(err.message || 'Failed to load sheet');
        setLoading(false);
        setRefreshing(false);
        hasLoadedRef.current = true;
      },
    });
  }, [tick]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFetchRef.current < VISIBILITY_DEBOUNCE_MS) return;
      reload();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [reload]);

  return { data, loading, refreshing, error, reload };
}
