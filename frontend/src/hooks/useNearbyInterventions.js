import { useEffect, useState } from 'react';
import * as interventionService from '../services/interventionService.js';

// Recherche les interventions disponibles proches du technicien
export const useNearbyInterventions = (canSearch, initialRayon = 10) => {
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async (rayon) => {
    setLoading(true);
    setError('');
    try {
      const data = await interventionService.getNearbyInterventions(rayon);
      setResults(data);
      setSearched(true);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!canSearch) return;

    const fetchInitial = async () => {
      try {
        const data = await interventionService.getNearbyInterventions(initialRayon);
        setResults(data);
        setSearched(true);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchInitial();
  }, [canSearch, initialRayon]);

  return { results, searched, loading, error, search };
};
