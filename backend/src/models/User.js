import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import pointSchema from '../utils/PointSchema.js';


const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['client', 'technicien'], required: true },


  isAvailable: { type: Boolean, default: false },
  location: { type: pointSchema, default: undefined },
  positionUpdatedAt: { type: Date },
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});


userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

export default mongoose.model('User', userSchema);
