import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import MapView from '../../components/map/MapView.jsx';
import { useInterventions } from '../../hooks/useInterventions.js';
import { STATUS_LABELS, formatDate, fromGeoPoint } from '../../utils/format.js';

const Interventions = () => {
  const { interventions, secteurs, loading, error, loadInterventions } = useInterventions({
    includeSecteurs: true,
  });
  const [status, setStatus] = useState('');
  const [secteur, setSecteur] = useState('');

  const handleFilterChange = (nextStatus, nextSecteur) => {
    setStatus(nextStatus);
    setSecteur(nextSecteur);
    loadInterventions({ status: nextStatus, secteur: nextSecteur });
  };

  const markers = interventions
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

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mes interventions</h1>
          <p className="muted-text">Filtrez vos signalements et consultez leur suivi</p>
        </div>
        <Link to="/client/interventions/new" className="btn-primary btn-inline">
          + Signaler une panne
        </Link>
      </div>

      <div className="panel">
        <div className="filter-row">
          <div className="field-inline">
            <label className="field-label" htmlFor="filter-status">Statut</label>
            <select
              id="filter-status"
              className="field-input field-simple"
              value={status}
              onChange={(e) => handleFilterChange(e.target.value, secteur)}
            >
              <option value="">Tous les statuts</option>
              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="field-inline">
            <label className="field-label" htmlFor="filter-secteur">Secteur</label>
            <select
              id="filter-secteur"
              className="field-input field-simple"
              value={secteur}
              onChange={(e) => handleFilterChange(status, e.target.value)}
            >
              <option value="">Tous les secteurs</option>
              {secteurs.map((sec) => (
                <option key={sec._id} value={sec._id}>
                  {sec.libelle}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {markers.length > 0 && (
        <div className="panel">
          <MapView markers={markers} height="260px" />
        </div>
      )}

      <div className="panel">
        <h2 className="section-title">Signalements ({interventions.length})</h2>
        {loading ? (
          <p className="muted-text">Chargement...</p>
        ) : interventions.length === 0 ? (
          <p className="muted-text">Aucune intervention ne correspond aux filtres.</p>
        ) : (
          <div className="list-grid">
            {interventions.map((item) => (
              <div key={item._id} className="item-card">
                <div className="item-card-top">
                  <strong>{item.title}</strong>
                  <span className={`status-badge status-${item.status}`}>
                    {STATUS_LABELS[item.status]}
                  </span>
                </div>
                <p className="muted-text">
                  {item.site?.name} • {item.secteur?.libelle}
                </p>
                <div className="item-card-footer">
                  <span className="muted-text">{formatDate(item.createdAt)}</span>
                  <Link
                    to={`/client/interventions/${item._id}`}
                    className="btn-secondary btn-sm"
                  >
                    Voir le détail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Navbar>
  );
};

export default Interventions;
