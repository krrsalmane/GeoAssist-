import { useState } from 'react';

// Récupère la position GPS du navigateur et appelle onSuccess(lat, lng)
export const useGeolocation = () => {
  const [locating, setLocating] = useState(false);

  const getPosition = (onSuccess, onError) => {
    if (!navigator.geolocation) {
      onError('Géolocalisation non supportée. Cliquez sur la carte pour choisir votre position.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onSuccess(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setLocating(false);
        onError('Autorisation GPS refusée. Cliquez manuellement sur la carte ci-dessous.');
      }
    );
  };

  return { locating, getPosition };
};
