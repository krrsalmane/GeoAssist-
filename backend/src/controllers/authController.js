import * as authService from '../services/authService.js';

export const login = async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  res.json(result);
};

// req.user est rempli par authMiddleware
export const me = (req, res) => {
  res.json(req.user);
};