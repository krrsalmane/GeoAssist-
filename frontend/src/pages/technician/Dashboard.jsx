import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from 'lucide-react';
import Navbar from '../../components/layout/Navbar.jsx';
import MapView from '../../components/map/MapView.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useGeolocation } from '../../hooks/useGeolocation.js';
import * as technicianService from '../../services/technicianService.js';
import { formatDate, fromGeoPoint, toGeoPoint } from '../../utils/format.js';

const Dashboard = () => {
  const { user, updateUser } = useAuth();
  const { locating, getPosition } = useGeolocation();
  const savedPoint = fromGeoPoint(user.location);

  const [selected, setSelected] = useState(savedPoint);
  const [savingAvail, setSavingAvail] = useState(false);
  const [savingPos, setSavingPos] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleToggleAvailability = async () => {
    setSavingAvail(true);
    setError('');
    setSuccess('');
    try {
      const res = await technicianService.updateAvailability(!user.isAvailable);
      updateUser({ isAvailable: res.isAvailable });
      setSuccess(
        res.isAvailable ? 'Vous êtes maintenant disponible.' : 'Vous êtes maintenant indisponible.'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingAvail(false);
    }
  };

  const savePosition = async (lat, lng) => {
    setSavingPos(true);
    setError('');
    setSuccess('');
    try {
      const res = await technicianService.updatePosition(toGeoPoint(lat, lng));
      updateUser({
        location: res.location,
        positionUpdatedAt: res.positionUpdatedAt,
      });
      setSelected({ lat, lng });
      setSuccess('Position enregistrée avec succès.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingPos(false);
    }
  };

  const handleUseBrowserGps = () => {
    setError('');
    setSuccess('');
    getPosition(savePosition, setError);
  };

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">Espace Technicien</h1>
          <p className="muted-text">Gérez votre disponibilité et votre position sur le terrain</p>
        </div>
        <div className="actions-row">
          <Link to="/technician/nearby" className="btn-primary btn-inline">
            Chercher à proximité
          </Link>
          <Link to="/technician/interventions" className="btn-secondary">
            Mes missions
          </Link>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      {/* Disponibilité */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="section-title">Disponibilité</h2>
            <p className="muted-text">
              Statut actuel :{' '}
              <strong className={user.isAvailable ? 'text-ok' : 'text-muted'}>
                {user.isAvailable ? 'Disponible' : 'Indisponible'}
              </strong>
            </p>
          </div>
          <button
            type="button"
            className="btn-primary btn-inline"
            disabled={savingAvail}
            onClick={handleToggleAvailability}
          >
            {savingAvail
              ? 'Mise à jour...'
              : user.isAvailable
                ? 'Passer indisponible'
                : 'Passer disponible'}
          </button>
        </div>
      </div>

      {/* Position */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="section-title">Ma position</h2>
            <p className="muted-text">
              {savedPoint
                ? `Enregistrée : ${savedPoint.lat.toFixed(5)}, ${savedPoint.lng.toFixed(5)} (le ${formatDate(user.positionUpdatedAt)})`
                : 'Aucune position enregistrée'}
            </p>
          </div>
          <div className="actions-row">
            <button
              type="button"
              className="btn-secondary"
              disabled={locating || savingPos}
              onClick={handleUseBrowserGps}
            >
              <Navigation size={15} />
              {locating ? 'Localisation...' : 'Position GPS'}
            </button>
            {selected && (
              <button
                type="button"
                className="btn-primary btn-inline"
                disabled={savingPos}
                onClick={() => savePosition(selected.lat, selected.lng)}
              >
                {savingPos ? 'Enregistrement...' : 'Enregistrer le point'}
              </button>
            )}
          </div>
        </div>

        <p className="muted-text" style={{ marginBottom: 10 }}>
          Cliquez sur la carte pour choisir ou ajuster votre position manuellement :
        </p>

        <MapView
          selected={selected}
          onSelect={(lat, lng) => setSelected({ lat, lng })}
          height="320px"
        />
      </div>
    </Navbar>
  );
};

export default Dashboard;
