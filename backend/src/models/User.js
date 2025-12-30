const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    hostel: { type: String, default: 'General' },
    passwordHash: { type: String, required: true },
    otpCode: { type: String },
    otpExpires: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ phone: 1 });

userSchema.methods.toPublicProfile = function toPublicProfile() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    hostel: this.hostel,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
