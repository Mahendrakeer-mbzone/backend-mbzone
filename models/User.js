const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    unique: true,
    required: true,
  },
  email: {
    type: String,
  },
  FreeFireUID: {
    type: String,
    required: true,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },

  // ✅ Recommended Fields for Growth
  profileImage: {
    type: String,
    default: '', // optional URL for profile image
  },
  lastLogin: {
    type: Date,
  },
  deviceInfo: {
    type: String,
  },
  banned: {
    type: Boolean,
    default: false,
  },
  matchesPlayed: {
    type: Number,
    default: 0,
  },
  matchesWon: {
    type: Number,
    default: 0,
  },
  loginToken: {
    type: String,
  },

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
