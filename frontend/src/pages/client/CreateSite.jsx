import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import MapView from '../../components/map/MapView.jsx';
import * as siteService from '../../services/siteService.js';
import { useSites } from '../../hooks/useSites.js';
import { toGeoPoint } from '../../utils/format.js';

const CreateSite = () => {
  const navigate = useNavigate();
  const { secteurs, error: loadError } = useSites({ includeSites: false, activeSecteursOnly: true });

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [secteur, setSecteur] = useState('');
  const [selected, setSelected] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedSecteur = secteur || (secteurs[0]?._id ?? '');
  const displayError = formError || loadError;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!selected) {
      setFormError('Veuillez cliquer sur la carte pour placer le site.');
      return;
    }

    setSubmitting(true);
    try {
      await siteService.createSite({
        name,
        address,
        secteur: selectedSecteur,
        location: toGeoPoint(selected.lat, selected.lng),
      });
      navigate('/client/sites');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nouveau site</h1>
          <p className="muted-text">Renseignez les informations et placez le site sur la carte</p>
        </div>
        <Link to="/client/sites" className="btn-secondary">
          Retour aux sites
        </Link>
      </div>

      <div className="panel">
        {displayError && <div className="alert-error">{displayError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="name">Nom du site</label>
              <input
                id="name"
                className="field-input field-simple"
                placeholder="Ex : Usine Maarif"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="address">Adresse</label>
              <input
                id="address"
                className="field-input field-simple"
                placeholder="Ex : Bd Zerktouni, Casablanca"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="secteur">Secteur actif</label>
              <select
                id="secteur"
                className="field-input field-simple"
                value={selectedSecteur}
                onChange={(e) => setSecteur(e.target.value)}
                required
              >
                {secteurs.map((sec) => (
                  <option key={sec._id} value={sec._id}>
                    {sec.libelle} ({sec.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <span className="field-label">
              Position sur la carte{' '}
              {selected
                ? `(${selected.lat.toFixed(5)}, ${selected.lng.toFixed(5)})`
                : '— cliquez sur la carte pour placer le repère'}
            </span>
            <MapView
              selected={selected}
              onSelect={(lat, lng) => setSelected({ lat, lng })}
              height="320px"
            />
          </div>

          <button type="submit" className="btn-primary btn-inline" disabled={submitting}>
            {submitting ? 'Création...' : 'Créer le site'}
          </button>
        </form>
      </div>
    </Navbar>
  );
};

export default CreateSite;
