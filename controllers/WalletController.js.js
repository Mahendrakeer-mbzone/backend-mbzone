const crypto = require('crypto');
// backend/controllers/walletController.js
const Razorpay = require('razorpay');
const Wallet = require('../models/Wallet');
const User = require('../models/User');
const Notification = require('../models/notificationModel');
require('dotenv').config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

const createRazorpayOrder = async (req, res) => {
  const { amount, userId } = req.body;

  if (!amount || !userId) {
    return res.status(400).json({ message: 'Amount and userId are required' });
  }

  const options = {
    amount: amount * 100, // Razorpay works with paisa
    currency: 'INR',
    receipt: `receipt_wallet_${Date.now()}`,
  };

  try {
    const order = await razorpay.orders.create(options);
    res.status(200).json({
      success: true,
      orderId: order.id,
      key: process.env.RAZORPAY_KEY_ID, // send key to frontend
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create Razorpay order', error });
  }
};



// 2. Verify Payment & Add to Wallet

const verifyAndAddToWallet = async (req, res) => {
  const {
    userId,
    amount,
    razorpay_payment_id,
    razorpay_order_id,
    razorpay_signature,
  } = req.body;

  if (!userId || !amount || !razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid signature from Razorpay" });
    }

    let wallet = await Wallet.findOne({ user: userId });
    if (!wallet) {
      wallet = new Wallet({ user: userId });
    }

    wallet.balance += amount;
    wallet.transactions.push({
      type: 'add',
      amount,
      reason: 'Wallet top-up via Razorpay',
    });

    await wallet.save();

    return res.status(200).json({
      success: true,
      message: 'Wallet updated successfully',
      balance: wallet.balance
    });
  } catch (error) {
    console.error('Wallet verify error:', error);
    res.status(500).json({ message: 'Server error', error });
  }
};



const getMyWallet = async (req, res) => {
  const userId = req.params.id;

  try {
    const mywallet = await Wallet.findOne({ user: userId });
    const user = await User.findById(userId);

    if (!mywallet || !user) {
      return res.status(404).json({ success: false, message: "Wallet or user not found" });
    }

    const balance = mywallet.balance;

    // ✅ Wallet low auto-notification logic
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 din pehle

    if (
      balance <= 0 &&
      (!user.walletLowNotificationSentAt || user.walletLowNotificationSentAt < twoDaysAgo)
    ) {
      // ✅ Check if same notification already exists and unread
      const existing = await Notification.findOne({
        user: userId,
        type: 'wallet_low',
        isRead: false,
      });

      if (!existing) {
        await Notification.create({
          user: userId,
          title: '⚠️ Wallet Low!',
          message: 'Your wallet is empty. Recharge to join more matches.',
          type: 'wallet_low',
        });
      }

      // ✅ Update notification sent time
      user.walletLowNotificationSentAt = now;
      await user.save();
    }

    res.status(200).json({
      success: true,
      balance,
      wallet: mywallet, // ✅ send full wallet for frontend
    });
  } catch (error) {
    console.error("Wallet fetching error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching wallet",
      error,
    });
  }
};
module.exports = {
  getMyWallet,
  createRazorpayOrder,
  verifyAndAddToWallet,
};
