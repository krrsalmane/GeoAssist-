import { useEffect, useState } from 'react';
import * as interventionService from '../services/interventionService.js';

// Charge les statistiques du client par secteur et par période
export const useSectorStats = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async (debut = '', fin = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await interventionService.getSectorStats(debut, fin);
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const data = await interventionService.getSectorStats('', '');
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();
  }, []);

  return { stats, loading, error, loadStats };
};
