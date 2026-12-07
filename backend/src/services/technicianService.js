import Intervention from '../models/Intervention.js';
import AppError from '../utils/AppError.js';

export const updatePosition = async (user, location) => {
  user.location = location;
  user.positionUpdatedAt = new Date();
  await user.save(); 
  return user;
};

export const updateAvailability = async (user, isAvailable) => {
  user.isAvailable = isAvailable;
  await user.save();
  return user;
};

export const checkEligibility = async (user) => {
  if (!user.isAvailable) {
    throw new AppError('Vous devez être disponible', 403);
  }

  if (!user.location) {
    throw new AppError('Vous devez enregistrer votre position', 400);
  }

  const activeMission = await Intervention.exists({
    technicien: user._id,
    status: { $in: ['affectee', 'en_cours'] },
  });

  if (activeMission) {
    throw new AppError('Vous avez déjà une mission active', 409);
  }
};