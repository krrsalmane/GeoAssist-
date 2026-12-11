import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import MapView from '../../components/map/MapView.jsx';
import * as interventionService from '../../services/interventionService.js';
import { useInterventions } from '../../hooks/useInterventions.js';
import { STATUS_LABELS, formatDate, fromGeoPoint } from '../../utils/format.js';

const MyInterventions = () => {
  const { interventions: missions, loading, error, loadInterventions } = useInterventions();
  const [status, setStatus] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleStatusFilter = (nextStatus) => {
    setStatus(nextStatus);
    loadInterventions({ status: nextStatus });
  };

  const handleChangeStatus = async (id, nextStatus) => {
    setUpdatingId(id);
    setActionError('');
    try {
      await interventionService.changeStatus(id, nextStatus);
      await loadInterventions({ status });
    } catch (err) {
      setActionError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const markers = missions
    .map((item) => {
      const coords = fromGeoPoint(item.location);
      return coords
        ? {
            id: item._id,
            lat: coords.lat,
            lng: coords.lng,
            title: item.title,
            subtitle: `${item.site?.name || ''} — ${STATUS_LABELS[item.status]}`,
          }
        : null;
    })
    .filter(Boolean);

  const displayError = actionError || error;

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mes missions</h1>
          <p className="muted-text">Démarrez, suivez et clôturez vos interventions</p>
        </div>
        <Link to="/technician/nearby" className="btn-primary btn-inline">
          Chercher à proximité
        </Link>
      </div>

      <div className="panel">
        <div className="filter-row">
          <div className="field-inline">
            <label className="field-label" htmlFor="mission-status">Filtrer par statut</label>
            <select
              id="mission-status"
              className="field-input field-simple"
              value={status}
              onChange={(e) => handleStatusFilter(e.target.value)}
            >
              <option value="">Toutes mes missions</option>
              <option value="affectee">Affectée</option>
              <option value="en_cours">En cours</option>
              <option value="terminee">Terminée</option>
            </select>
          </div>
        </div>
      </div>

      {displayError && <div className="alert-error">{displayError}</div>}

      {markers.length > 0 && (
        <div className="panel">
          <MapView markers={markers} height="250px" />
        </div>
      )}

      <div className="panel">
        <h2 className="section-title">Liste ({missions.length})</h2>
        {loading ? (
          <p className="muted-text">Chargement de vos missions...</p>
        ) : missions.length === 0 ? (
          <p className="muted-text">Aucune mission trouvée.</p>
        ) : (
          <div className="list-grid">
            {missions.map((item) => (
              <div key={item._id} className="item-card">
                <div className="item-card-top">
                  <strong>{item.title}</strong>
                  <span className={`status-badge status-${item.status}`}>
                    {STATUS_LABELS[item.status]}
                  </span>
                </div>
                <p className="muted-text">
                  {item.site?.name} ({item.site?.address}) • {item.secteur?.libelle}
                </p>
                <div className="item-card-footer">
                  <span className="muted-text">{formatDate(item.createdAt)}</span>
                  <div className="actions-row">
                    {item.status === 'affectee' && (
                      <button
                        type="button"
                        className="btn-primary btn-inline btn-sm"
                        disabled={updatingId === item._id}
                        onClick={() => handleChangeStatus(item._id, 'en_cours')}
                      >
                        Démarrer
                      </button>
                    )}
                    {item.status === 'en_cours' && (
                      <button
                        type="button"
                        className="btn-primary btn-inline btn-sm"
                        disabled={updatingId === item._id}
                        onClick={() => handleChangeStatus(item._id, 'terminee')}
                      >
                        Terminer
                      </button>
                    )}
                    <Link
                      to={`/technician/interventions/${item._id}`}
                      className="btn-secondary btn-sm"
                    >
                      Détail &amp; notes
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Navbar>
  );
};

export default MyInterventions;
