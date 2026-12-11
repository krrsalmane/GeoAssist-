import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../layout/Navbar.jsx';
import MapView from '../map/MapView.jsx';
import * as interventionService from '../../services/interventionService.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useInterventionDetails } from '../../hooks/useInterventionDetails.js';
import { STATUS_LABELS, formatDate, fromGeoPoint } from '../../utils/format.js';

const InterventionDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { intervention, loading, error, reload } = useInterventionDetails(id);

  const [noteText, setNoteText] = useState('');
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isTechnician = user.role === 'technicien';
  const backPath = isTechnician ? '/technician/interventions' : '/client/interventions';

  const handleAddNote = async (event) => {
    event.preventDefault();
    if (!noteText.trim()) return;

    setSubmitting(true);
    setActionError('');
    try {
      await interventionService.addNote(id, noteText.trim());
      setNoteText('');
      await reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatus = async (nextStatus) => {
    setSubmitting(true);
    setActionError('');
    try {
      await interventionService.changeStatus(id, nextStatus);
      await reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const point = intervention ? fromGeoPoint(intervention.location) : null;
  const displayError = actionError || error;

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {intervention ? intervention.title : 'Détail de l’intervention'}
          </h1>
          {intervention && (
            <span className={`status-badge status-${intervention.status}`} style={{ marginTop: 6 }}>
              {STATUS_LABELS[intervention.status]}
            </span>
          )}
        </div>
        <Link to={backPath} className="btn-secondary">
          Retour à la liste
        </Link>
      </div>

      {loading ? (
        <div className="panel">Chargement du détail...</div>
      ) : displayError && !intervention ? (
        <div className="alert-error">{displayError}</div>
      ) : intervention ? (
        <>
          {displayError && <div className="alert-error">{displayError}</div>}

          {/* Informations principales */}
          <div className="panel">
            <p className="muted-text">{intervention.description}</p>

            <div className="info-grid">
              <div>
                <strong>Site :</strong> {intervention.site?.name} ({intervention.site?.address})
              </div>
              <div>
                <strong>Secteur :</strong> {intervention.secteur?.libelle}
              </div>
              <div>
                <strong>Client :</strong> {intervention.client?.name}
              </div>
              <div>
                <strong>Technicien :</strong> {intervention.technicien?.name || 'Non affecté'}
              </div>
              <div>
                <strong>Créée le :</strong> {formatDate(intervention.createdAt)}
              </div>
              <div>
                <strong>Clôturée le :</strong> {formatDate(intervention.closedAt)}
              </div>
            </div>

            {isTechnician && intervention.status !== 'terminee' && (
              <div className="actions-row">
                {intervention.status === 'affectee' && (
                  <button
                    type="button"
                    className="btn-primary btn-inline"
                    disabled={submitting}
                    onClick={() => handleStatus('en_cours')}
                  >
                    Démarrer l&apos;intervention
                  </button>
                )}
                {intervention.status === 'en_cours' && (
                  <button
                    type="button"
                    className="btn-primary btn-inline"
                    disabled={submitting}
                    onClick={() => handleStatus('terminee')}
                  >
                    Terminer l&apos;intervention
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Carte */}
          {point && (
            <div className="panel">
              <h2 className="section-title">Localisation du site</h2>
              <MapView
                markers={[
                  {
                    id: intervention._id,
                    lat: point.lat,
                    lng: point.lng,
                    title: intervention.site?.name || intervention.title,
                    subtitle: intervention.site?.address,
                  },
                ]}
                height="260px"
              />
            </div>
          )}

          {/* Historique */}
          <div className="panel">
            <h2 className="section-title">Historique des statuts</h2>
            <ul className="timeline-list">
              {intervention.history.map((item, idx) => (
                <li key={idx} className="timeline-item">
                  <span className={`status-badge status-${item.status}`}>
                    {STATUS_LABELS[item.status]}
                  </span>
                  <span>par {item.actor?.name || 'Utilisateur'}</span>
                  <span className="muted-text">{formatDate(item.date)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Notes */}
          <div className="panel">
            <h2 className="section-title">Journal des notes ({intervention.notes.length})</h2>
            {intervention.notes.length === 0 ? (
              <p className="muted-text" style={{ marginBottom: 14 }}>
                Aucune note pour le moment.
              </p>
            ) : (
              <ul className="notes-list">
                {intervention.notes.map((note) => (
                  <li key={note._id} className="note-item">
                    <div className="note-meta">
                      <strong>{note.author?.name || 'Utilisateur'}</strong>
                      <span className="muted-text">{formatDate(note.date)}</span>
                    </div>
                    <p className="note-text">{note.text}</p>
                  </li>
                ))}
              </ul>
            )}

            {intervention.status === 'terminee' ? (
              <p className="muted-text">Intervention clôturée : ajout de note désactivé.</p>
            ) : (
              <form onSubmit={handleAddNote} className="note-form">
                <textarea
                  className="field-textarea"
                  rows="3"
                  maxLength={1000}
                  placeholder="Ajouter une observation (1 à 1000 caractères)..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary btn-inline" disabled={submitting}>
                  {submitting ? 'Envoi...' : 'Ajouter la note'}
                </button>
              </form>
            )}
          </div>
        </>
      ) : null}
    </Navbar>
  );
};

export default InterventionDetails;
