import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import MapView from '../../components/map/MapView.jsx';
import * as siteService from '../../services/siteService.js';
import { useSites } from '../../hooks/useSites.js';
import { fromGeoPoint, toGeoPoint } from '../../utils/format.js';

const Sites = () => {
  const { sites, secteurs, loading, error, reload } = useSites();
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingSite, setEditingSite] = useState(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [secteurId, setSecteurId] = useState('');
  const [point, setPoint] = useState(null);
  const [saving, setSaving] = useState(false);

  const startEdit = (site) => {
    setEditingSite(site);
    setName(site.name);
    setAddress(site.address);
    setSecteurId(site.secteur?._id || '');
    setPoint(fromGeoPoint(site.location));
    setFormError('');
    setSuccess('');
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    setSuccess('');

    try {
      const body = { name, address };

      if (secteurId && secteurId !== editingSite.secteur?._id) {
        body.secteur = secteurId;
      }

      const oldPoint = fromGeoPoint(editingSite.location);
      if (point && oldPoint && (point.lat !== oldPoint.lat || point.lng !== oldPoint.lng)) {
        body.location = toGeoPoint(point.lat, point.lng);
      }

      await siteService.updateSite(editingSite._id, body);
      setSuccess('Site mis à jour.');
      setEditingSite(null);
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const markers = sites
    .map((site) => {
      const coords = fromGeoPoint(site.location);
      return coords
        ? {
            id: site._id,
            lat: coords.lat,
            lng: coords.lng,
            title: site.name,
            subtitle: `${site.address} — ${site.secteur?.libelle || ''}`,
          }
        : null;
    })
    .filter(Boolean);

  const displayError = formError || error;

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mes sites</h1>
          <p className="muted-text">Gérez vos sites localisés et créez-en de nouveaux</p>
        </div>
        <Link to="/client/sites/new" className="btn-primary btn-inline">
          + Nouveau site
        </Link>
      </div>

      {displayError && <div className="alert-error">{displayError}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="panel">
        <h2 className="section-title">Carte de vos sites</h2>
        <MapView
          markers={markers}
          selected={editingSite ? point : null}
          onSelect={editingSite ? (lat, lng) => setPoint({ lat, lng }) : null}
          height="300px"
        />
        {editingSite && (
          <p className="muted-text" style={{ marginTop: 8 }}>
            Astuce : cliquez sur la carte si vous souhaitez déplacer le point (bloqué dès le
            premier signalement).
          </p>
        )}
      </div>

      {editingSite && (
        <div className="panel">
          <div className="panel-header">
            <h2 className="section-title">Modifier : {editingSite.name}</h2>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setEditingSite(null)}
            >
              Annuler
            </button>
          </div>

          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="field">
                <label className="field-label" htmlFor="edit-name">Nom du site</label>
                <input
                  id="edit-name"
                  className="field-input field-simple"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="edit-address">Adresse</label>
                <input
                  id="edit-address"
                  className="field-input field-simple"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="edit-secteur">Secteur</label>
                <select
                  id="edit-secteur"
                  className="field-input field-simple"
                  value={secteurId}
                  onChange={(e) => setSecteurId(e.target.value)}
                >
                  {!editingSite.secteur?.isActive && (
                    <option value={editingSite.secteur?._id}>
                      {editingSite.secteur?.libelle} (inactif)
                    </option>
                  )}
                  {secteurs.map((sec) => (
                    <option key={sec._id} value={sec._id}>
                      {sec.libelle} ({sec.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn-primary btn-inline" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </form>
        </div>
      )}

      <div className="panel">
        <h2 className="section-title">Liste ({sites.length})</h2>
        {loading ? (
          <p className="muted-text">Chargement des sites...</p>
        ) : sites.length === 0 ? (
          <p className="muted-text">Aucun site enregistré pour le moment.</p>
        ) : (
          <div className="list-grid">
            {sites.map((site) => (
              <div key={site._id} className="item-card">
                <div className="item-card-top">
                  <strong>{site.name}</strong>
                  <span className={site.secteur?.isActive ? 'badge-ok' : 'badge-muted'}>
                    {site.secteur?.libelle}
                  </span>
                </div>
                <p className="muted-text">{site.address}</p>
                <div className="item-card-footer">
                  <span className="muted-text">
                    {site.location?.coordinates[1].toFixed(4)},{' '}
                    {site.location?.coordinates[0].toFixed(4)}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => startEdit(site)}
                  >
                    Modifier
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

export default Sites;
