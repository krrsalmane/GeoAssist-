import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { MapPin, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';

const Login = () => {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  
  if (user) {
    return <Navigate to={user.role === 'client' ? '/client' : '/technician'} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <div className="logo">
        <div className="logo-icon">
          <MapPin size={24} />
        </div>
        <h1 className="logo-title">GeoAssist</h1>
        <p className="logo-subtitle">Interventions techniques de proximité</p>
      </div>

      <div className="card">
        <h2 className="card-title">Connexion</h2>

        <form onSubmit={handleSubmit}>
          {error && <div className="alert-error" role="alert">{error}</div>}

          <div className="field">
            <label className="field-label" htmlFor="email">Adresse e-mail</label>
            <div className="field-box">
              <Mail className="field-icon" size={16} />
              <input
                id="email"
                className="field-input"
                type="email"
                placeholder="nom@entreprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="password">Mot de passe</label>
            <div className="field-box">
              <Lock className="field-icon" size={16} />
              <input
                id="password"
                className="field-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="Votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="field-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </main>
  );
};

export default Login;