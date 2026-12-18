import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

/** Loads `path` on mount (and when it changes). Returns { data, loading, error, reload, setData }. */
export default function useApi(path, { skip = false, initial = null } = {}) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (skip || !path) return;
    setLoading(true);
    setError('');
    try {
      setData(await api(path));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [path, skip]);

  useEffect(() => { reload(); }, [reload]);

  return { data, loading, error, reload, setData };
}
