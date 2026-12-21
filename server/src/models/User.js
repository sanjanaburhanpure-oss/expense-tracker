import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 30 },
  passwordHash: { type: String, required: true },
  darkMode: { type: Boolean, default: false },
});

export default mongoose.model('User', schema, 'accounts');
