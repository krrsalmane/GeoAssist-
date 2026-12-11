import { useEffect, useState } from 'react';
import * as siteService from '../services/siteService.js';

// Charge les sites du client et les secteurs
export const useSites = ({ includeSites = true, activeSecteursOnly = true } = {}) => {
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    const [sitesData, secteursData] = await Promise.all([
      includeSites ? siteService.getSites() : Promise.resolve([]),
      siteService.getSecteurs(activeSecteursOnly),
    ]);
    setSites(sitesData);
    setSecteurs(secteursData);
  };

  const reload = async () => {
    setLoading(true);
    setError('');
    try {
      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [sitesData, secteursData] = await Promise.all([
          includeSites ? siteService.getSites() : Promise.resolve([]),
          siteService.getSecteurs(activeSecteursOnly),
        ]);
        setSites(sitesData);
        setSecteurs(secteursData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadInitial();
  }, [includeSites, activeSecteursOnly]);

  return { sites, secteurs, loading, error, reload };
};
