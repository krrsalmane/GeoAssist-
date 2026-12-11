import mongoose from 'mongoose';
import pointSchema from '../utils/PointSchema.js';

const siteSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  secteur: { type: mongoose.Schema.Types.ObjectId, ref: 'Secteur', required: true },
  location: { type: pointSchema, required: true },
});

export default mongoose.model('Site', siteSchema);
