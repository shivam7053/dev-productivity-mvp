import mongoose, { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['IC', 'Manager', 'Admin'], default: 'IC' },
  name: { type: String, required: true },
  team: { type: String, required: true },
  title: { type: String, default: 'Software Engineer' },
  bio: { type: String, default: 'Passionate about building great software.' },
  avatarUrl: { type: String, default: '' },
  // Fields for managers to manage productivity targets/data
  throughput: { type: Number, default: 0 },
  cycleTime: { type: Number, default: 0 },
  leadTime: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const User = models.User || model('User', UserSchema);
export default User;