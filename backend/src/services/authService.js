import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import generateToken from '../utils/generateToken.js';

export const login = async (email, password) => {
  
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('E-mail ou mot de passe incorrect', 401);
  }

  const token = generateToken(user);

  
  const { password: _, ...userData } = user.toObject();

  return { token, user: userData };
};