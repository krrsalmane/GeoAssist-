import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import MapView from '../../components/map/MapView.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useNearbyInterventions } from '../../hooks/useNearbyInterventions.js';
import * as interventionService from '../../services/interventionService.js';
import { fromGeoPoint } from '../../utils/format.js';

const NearbyInterventions = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const techPoint = fromGeoPoint(user.location);
  const isAvailable = Boolean(user.isAvailable);
  const hasPosition = Boolean(techPoint);
  const canSearch = isAvailable && hasPosition;

  const { results, searched, loading, error: searchError, search } = useNearbyInterventions(canSearch);
  const [rayon, setRayon] = useState(10);
  const [claimingId, setClaimingId] = useState(null);
  const [claimError, setClaimError] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    setClaimError('');
    search(rayon);
  };

  const handleTakeCharge = async (id) => {
    setClaimingId(id);
    setClaimError('');
    try {
      await interventionService.takeCharge(id, Number(rayon));
      navigate('/technician/interventions');
    } catch (err) {
      setClaimError(err.message);
    } finally {
      setClaimingId(null);
    }
  };

  const displayError = claimError || searchError;

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">Interventions à proximité</h1>
          <p className="muted-text">
            Jusqu&apos;à 5 demandes disponibles triées de la plus proche à la plus éloignée
          </p>
        </div>
        <Link to="/technician" className="btn-secondary">
          Position &amp; disponibilité
        </Link>
      </div>

      {!canSearch && (
        <div className="alert-error">
          {!isAvailable && !hasPosition
            ? 'Passez votre statut ? disponible et enregistrez votre position dans '
            : !isAvailable
              ? 'Passez votre statut ? disponible dans '
              : 'Enregistrez votre position dans '}
          <Link to="/technician">Mon espace</Link> pour rechercher des demandes.
        </div>
      )}

      <div className="panel">
        <form onSubmit={handleSearch} className="filter-row">
          <div className="field-inline">
            <label className="field-label" htmlFor="rayon">
              Rayon de recherche (0.1 à 50 km)
            </label>
            <input
              id="rayon"
              type="number"
              min="0.1"
              max="50"
              step="0.1"
              className="field-input field-simple"
              value={rayon}
              onChange={(e) => setRayon(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary btn-inline" disabled={!canSearch || loading}>
            {loading ? 'Recherche...' : 'Rechercher'}
          </button>
        </form>

        {displayError && <div className="alert-error">{displayError}</div>}

        {techPoint && (
          <MapView
            selected={techPoint}
            radiusKm={Number(rayon)}
            height="280px"
          />
        )}
      </div>

      <div className="panel">
        <h2 className="section-title">Résultats ({results.length})</h2>
        {loading ? (
          <p className="muted-text">Recherche en cours...</p>
        ) : !searched ? (
          <p className="muted-text">Choisissez un rayon puis lancez la recherche.</p>
        ) : results.length === 0 ? (
          <p className="muted-text">Aucune intervention disponible dans ce rayon.</p>
        ) : (
          <div className="list-grid">
            {results.map((item) => (
              <div key={item._id} className="item-card">
                <div className="item-card-top">
                  <strong>{item.title}</strong>
                  <span className="badge-ok">{item.distanceKm} km</span>
                </div>
                <p className="muted-text">
                  Site : {item.siteName} • Secteur : {item.secteur}
                </p>
                <div className="item-card-footer">
                  <span className="muted-text">À prendre en charge</span>
                  <button
                    type="button"
                    className="btn-primary btn-inline btn-sm"
                    disabled={claimingId === item._id}
                    onClick={() => handleTakeCharge(item._id)}
                  >
                    {claimingId === item._id ? 'Prise en charge...' : 'Prendre en charge'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Navbar>
  );
};

export default NearbyInterventions;
