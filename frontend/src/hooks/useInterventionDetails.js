import { useEffect, useState } from 'react';
import * as interventionService from '../services/interventionService.js';

// Charge le détail complet d'une intervention (historique et notes)
export const useInterventionDetails = (interventionId) => {
  const [intervention, setIntervention] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = async () => {
    if (!interventionId) return;
    setLoading(true);
    setError('');
    try {
      const data = await interventionService.getIntervention(interventionId);
      setIntervention(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!interventionId) return;

    const fetchDetails = async () => {
      try {
        const data = await interventionService.getIntervention(interventionId);
        setIntervention(data);
        setError('');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [interventionId]);

  return { intervention, loading, error, reload };
};
