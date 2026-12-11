import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

// Usage : <ProtectedRoute role="client"> ... </ProtectedRoute>
const ProtectedRoute = ({ role, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="page-loading">Chargement...</p>;
  }

  // Pas connecté ou mauvais rôle -> page de connexion
  // (si l'utilisateur est connecté, Login le renvoie vers son propre espace)
  if (!user || user.role !== role) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;