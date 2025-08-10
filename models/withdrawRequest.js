const mongoose = require('mongoose');

const withdrawRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String },         // ✅ added
  email: { type: String },            // ✅ added
  phoneNumber: { type: String },      // ✅ added
  method: { type: String, required: true },   // e.g. upi / bank
  receiver: { type: String, required: true }, // UPI ID / account number
  bank: { type: String },
  remarks: String,
  amount: { type: Number, required: true },
  status: { type: String, default: 'pending' }, // pending / approved / rejected
  requestedAt: { type: Date, default: Date.now } // aka submittedAt
});

module.exports = mongoose.model('WithdrawRequest', withdrawRequestSchema);
