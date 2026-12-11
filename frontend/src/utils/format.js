// Libellés lisibles pour les statuts d'intervention
export const STATUS_LABELS = {
  a_prendre_en_charge: 'À prendre en charge',
  affectee: 'Affectée',
  en_cours: 'En cours',
  terminee: 'Terminée',
};

// Formate une date ISO en date/heure lisible
export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
};

// Convertit [lat, lng] (Leaflet) -> GeoJSON { type: 'Point', coordinates: [lng, lat] }
export const toGeoPoint = (lat, lng) => ({
  type: 'Point',
  coordinates: [Number(lng.toFixed(6)), Number(lat.toFixed(6))],
});

// Convertit GeoJSON -> { lat, lng } pour Leaflet
export const fromGeoPoint = (location) => {
  if (!location || !Array.isArray(location.coordinates)) return null;
  const [lng, lat] = location.coordinates;
  return { lat, lng };
};
