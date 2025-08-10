const Notification = require("../models/notificationModel");
const User = require("../models/User");
const Wallet = require("../models/Wallet");

// @desc    Create a new notification (admin only)
// @route   POST /api/admin/notifications
// @access  Admin
const createNotification = async (req, res) => {
  try {
    const {
      userId, // optional: agar user specific notification ho
      isGlobal = false,
      title,
      message,
      eventType = "general_announcement",
      reward = 0,
      redirectScreen = "home",
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: "Title and message are required." });
    }

    if (!isGlobal && !userId) {
      return res.status(400).json({ message: "User ID is required for non-global notifications." });
    }

    // Optional: check if user exists
    if (!isGlobal) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: "User not found." });
    }

    const notification = await Notification.create({
      user: isGlobal ? null : userId,
      isGlobal,
      title,
      message,
      eventType,
      reward,
      redirectScreen,
    });

    res.status(201).json({ message: "Notification created successfully", notification });
  } catch (error) {
    console.error("Create Notification Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// GET /api/notifications
const getUserNotifications = async (req, res) => {
  const userId = req.user._id;
  const notifications = await Notification.find({
    $or: [{ isGlobal: true }, { user: userId }],
  }).sort({ createdAt: -1 });

  res.json({ notifications });
};

const markNotificationAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    const notificationId = req.params.id;

    const notification = await Notification.findOne({
      _id: notificationId,
      $or: [{ user: userId }, { isGlobal: true }],
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found or unauthorized" });
    }

    if (!notification.read) {
      notification.read = true;

      // ✅ Check if reward exists and hasn't been added yet
      if (notification.reward && !notification.rewardAdded) {
        // 1. Get user's wallet
        let wallet = await Wallet.findOne({ user: userId });

        // 2. If no wallet found, create one (optional fallback)
        if (!wallet) {
          wallet = await Wallet.create({ user: userId, balance: 0 });
        }

        // 3. Add reward amount
        wallet.balance += notification.reward;
        await wallet.save();

        // 4. Mark reward as processed
        notification.rewardAdded = true;
      }

      await notification.save();
    }

    res.json({ message: "Notification marked as read", notification });

  } catch (error) {
    console.error("Mark Notification Read Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports={getUserNotifications,createNotification,markNotificationAsRead}