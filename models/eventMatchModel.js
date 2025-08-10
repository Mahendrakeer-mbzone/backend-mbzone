const mongoose = require("mongoose");

const eventMatchSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },

  round: {
    type: Number,
    required: true,
    default: 1, // Round 1 by default
  },

  matchNumber: {
    type: Number,
    required: true, // To track match order like Match 1, 2, etc.
  },

  teams: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    }
  ],
  title:{type:String,required:true},

  maxPlayers: {
    type: Number,
    required: true,
  },

  map: {
    type: String,
    required: true,
  },

  mode: {
    type: String,
    enum: ["Solo", "Duo", "Squad", "Custom"],
    default: "Squad",
  },

  imageUrl: {
    type: String, // This will come from event.imageUrl
    required: true,
  },

  rules: {
    type: String,
    default: "Follow all match rules strictly.",
  },

  startTime: {
    type: Date,
    required: true,
  },

  status: {
    type: String,
    enum: ["upcoming", "ongoing", "completed", "cancelled"],
    default: "upcoming",
  },

  roomDetails: {
    roomId: { type: String, default: "" },
    password: { type: String, default: "" },
    visibleAt: { type: Date }, // Time when room details will be shown to users
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("EventMatch", eventMatchSchema);
