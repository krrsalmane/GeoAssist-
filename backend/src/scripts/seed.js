import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Secteur from '../models/Secteur.js';

const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');

  const sectors = [
    { code: 'CASA-NORD', libelle: 'Casablanca Nord' },
    { code: 'CASA-SUD', libelle: 'Casablanca Sud' },
    { code: 'RABAT', libelle: 'Rabat', isActive: false },
  ];

  for (const sector of sectors) {
    const exists = await Secteur.exists({ code: sector.code });
    if (!exists) await Secteur.create(sector);
  }

  const users = [
    { name: 'Client Un', email: 'client1@geoassist.com', password: 'password123', role: 'client' },
    { name: 'Client Deux', email: 'client2@geoassist.com', password: 'password123', role: 'client' },
    {
      name: 'Technicien Un',
      email: 'tech1@geoassist.com',
      password: 'password123',
      role: 'technicien',
      isAvailable: true,
      location: point(-7.5898, 33.5731),
      positionUpdatedAt: new Date(),
    },
    {
      name: 'Technicien Deux',
      email: 'tech2@geoassist.com',
      password: 'password123',
      role: 'technicien',
      isAvailable: true,
      location: point(-7.5358, 33.5731),
      positionUpdatedAt: new Date(),
    },
  ];

  for (const user of users) {
    const exists = await User.exists({ email: user.email });
    if (!exists) await User.create(user);
  }

  console.log('Seed completed: ensured 3 sectors and 4 users (2 clients, 2 technicians)');
  console.log('Password for all accounts: password123');

  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error('Seed error:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
