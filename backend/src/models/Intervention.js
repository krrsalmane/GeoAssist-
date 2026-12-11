import mongoose from 'mongoose';
import pointSchema from '../utils/PointSchema.js';

export const statuses = ['a_prendre_en_charge', 'affectee', 'en_cours', 'terminee'];

const interventionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
  secteur: { type: mongoose.Schema.Types.ObjectId, ref: 'Secteur', required: true },
  technicien: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  // Copie de la position du site (pour $geoNear)
  location: { type: pointSchema, required: true },

  status: { type: String, enum: statuses, default: 'a_prendre_en_charge' },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },

  // Historique des statuts
  history: [
    {
      status: { type: String, enum: statuses, required: true },
      actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      date: { type: Date, default: Date.now },
    },
  ],

  // Notes du journal
  notes: [
    {
      text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
      author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      date: { type: Date, default: Date.now },
    },
  ],
});

// Index obligatoire pour la recherche par proximité
interventionSchema.index({ location: '2dsphere' });

export default mongoose.model('Intervention', interventionSchema);