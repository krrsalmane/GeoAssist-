import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

// Raccourci : const { user, login, logout } = useAuth();
export const useAuth = () => useContext(AuthContext);
