import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import * as interventionService from '../../services/interventionService.js';
import { useSites } from '../../hooks/useSites.js';

const CreateIntervention = () => {
  const navigate = useNavigate();
  const { sites, loading, error: loadError } = useSites();

  const [siteId, setSiteId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const defaultSite = sites.find((s) => s.secteur?.isActive)?._id || sites[0]?._id || '';
  const selectedSiteId = siteId || defaultSite;
  const displayError = formError || loadError;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      await interventionService.createIntervention({
        site: selectedSiteId,
        title,
        description,
      });
      navigate('/client/interventions');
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
          <h1 className="page-title">Signaler une panne</h1>
          <p className="muted-text">Créez une demande d&apos;intervention sur un de vos sites</p>
        </div>
        <Link to="/client/interventions" className="btn-secondary">
          Retour aux interventions
        </Link>
      </div>

      <div className="panel">
        {displayError && <div className="alert-error">{displayError}</div>}

        {loading ? (
          <p className="muted-text">Chargement de vos sites...</p>
        ) : sites.length === 0 ? (
          <div>
            <p className="muted-text">Vous devez d&apos;abord créer un site.</p>
            <Link to="/client/sites/new" className="btn-primary btn-inline">
              Créer un site
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="site">Site concerné</label>
              <select
                id="site"
                className="field-input field-simple"
                value={selectedSiteId}
                onChange={(e) => setSiteId(e.target.value)}
                required
              >
                {sites.map((s) => (
                  <option key={s._id} value={s._id} disabled={!s.secteur?.isActive}>
                    {s.name} — {s.secteur?.libelle}
                    {!s.secteur?.isActive ? ' (secteur désactivé)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="title">Titre de la panne</label>
              <input
                id="title"
                className="field-input field-simple"
                placeholder="Ex : Panne de climatisation"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="description">Description</label>
              <textarea
                id="description"
                className="field-textarea"
                rows="4"
                placeholder="Décrivez le problème constaté..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary btn-inline" disabled={submitting}>
              {submitting ? 'Envoi...' : 'Créer le signalement'}
            </button>
          </form>
        )}
      </div>
    </Navbar>
  );
};

export default CreateIntervention;
