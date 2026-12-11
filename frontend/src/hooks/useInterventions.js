import { useEffect, useState } from 'react';
import * as interventionService from '../services/interventionService.js';
import * as siteService from '../services/siteService.js';

// Charge la liste des interventions (avec filtres optionnels)
export const useInterventions = ({ includeSecteurs = false } = {}) => {
  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInterventions = async (filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const data = await interventionService.getInterventions(filters);
      setInterventions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [list, secs] = await Promise.all([
          interventionService.getInterventions({}),
          includeSecteurs ? siteService.getSecteurs(false) : Promise.resolve([]),
        ]);
        setInterventions(list);
        setSecteurs(secs);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadInitial();
  }, [includeSecteurs]);

  return { interventions, secteurs, loading, error, loadInterventions };
};
