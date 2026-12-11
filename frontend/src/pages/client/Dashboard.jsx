import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import { useSectorStats } from '../../hooks/useSectorStats.js';

const Dashboard = () => {
  const { stats, loading, error, loadStats } = useSectorStats();
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');

  const handleFilter = (event) => {
    event.preventDefault();
    loadStats(debut, fin);
  };

  const handleReset = () => {
    setDebut('');
    setFin('');
    loadStats('', '');
  };

  const totalInterventions = stats.reduce((sum, item) => sum + item.total, 0);
  const totalTerminees = stats.reduce((sum, item) => sum + item.terminees, 0);

  return (
    <Navbar>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de bord Client</h1>
          <p className="muted-text">Suivi de vos interventions par secteur et par période</p>
        </div>
        <div className="actions-row">
          <Link to="/client/sites/new" className="btn-secondary">
            + Nouveau site
          </Link>
          <Link to="/client/interventions/new" className="btn-primary btn-inline">
            + Signaler une panne
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="panel stat-card">
          <span className="muted-text">Total interventions</span>
          <strong className="stat-value">{totalInterventions}</strong>
        </div>
        <div className="panel stat-card">
          <span className="muted-text">Interventions terminées</span>
          <strong className="stat-value">{totalTerminees}</strong>
        </div>
        <div className="panel stat-card">
          <span className="muted-text">Secteurs concernés</span>
          <strong className="stat-value">{stats.length}</strong>
        </div>
      </div>

      <div className="panel">
        <h2 className="section-title">Statistiques par secteur</h2>

        <form onSubmit={handleFilter} className="filter-row">
          <div className="field-inline">
            <label className="field-label" htmlFor="debut">Du</label>
            <input
              id="debut"
              type="date"
              className="field-input field-simple"
              value={debut}
              onChange={(e) => setDebut(e.target.value)}
            />
          </div>

          <div className="field-inline">
            <label className="field-label" htmlFor="fin">Au</label>
            <input
              id="fin"
              type="date"
              className="field-input field-simple"
              value={fin}
              onChange={(e) => setFin(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary btn-inline">
            Filtrer
          </button>
          {(debut || fin) && (
            <button type="button" className="btn-secondary" onClick={handleReset}>
              Réinitialiser
            </button>
          )}
        </form>

        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <p className="muted-text">Chargement des statistiques...</p>
        ) : stats.length === 0 ? (
          <p className="muted-text">Aucune intervention sur cette période.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Secteur</th>
                  <th>État</th>
                  <th>Total</th>
                  <th>Terminées</th>
                  <th>Délai moyen</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((row) => (
                  <tr key={row.secteurId}>
                    <td>
                      <strong>{row.libelle}</strong> ({row.code})
                    </td>
                    <td>
                      {row.isActive ? (
                        <span className="badge-ok">Actif</span>
                      ) : (
                        <span className="badge-muted">Inactif</span>
                      )}
                    </td>
                    <td>{row.total}</td>
                    <td>{row.terminees}</td>
                    <td>
                      {row.delaiMoyen !== null && row.delaiMoyen !== undefined
                        ? `${row.delaiMoyen} min`
                        : 'Non renseigné'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Navbar>
  );
};

export default Dashboard;
