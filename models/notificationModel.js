const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // agar null hai to sab ke liye global notification
    },
    isGlobal: {
      type: Boolean,
      default: false, // true hoga to sab users ke liye notification hai
    },
    title: {
      type: String,
      required: true,
    },
    rewardAdded: { type: Boolean, default: false }, // ✅ Add this

    read: { type: Boolean, default: false }, // ✅ required!

    message: {
      type: String,
      required: true,
    },
    eventType: {
      type: String,
      enum: [
        "wallet_low",
        "tournament_joined",
        "reward_credited",
        "custom_match_ready",
        "general_announcement",
        "match_result",
        "system_update",
        "reminder",
      ],
      default: "general_announcement",
    },
    reward: {
      type: Number,
      default: 0, // agar koi reward mila ho to
    },
    redirectScreen: {
      type: String,
      enum: ["home", "reward", "profile", "tournament", "custom_match", "history"],
      default: "home",
    },
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ], // multiple users mark as read kar sake (especially for global)
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
