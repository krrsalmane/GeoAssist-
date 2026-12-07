import mongoose from 'mongoose';


const pointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (c) =>
          c.length === 2 && c[0] >= -180 && c[0] <= 180 && c[1] >= -90 && c[1] <= 90,
        message: 'coordinates doit être [longitude, latitude] avec des valeurs valides',
      },
    },
  },
  { _id: false }
);

export default pointSchema;
