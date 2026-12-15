import User from '../models/User.js';

const userRepository = {
  findByEmail(email) {
    return User.findOne({ email }).select('+password');
  },

  findById(id) {
    return User.findById(id);
  },

  save(user) {
    return user.save();
  },
};

export default userRepository;
