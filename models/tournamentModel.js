const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  roomName: { type: String },
  gameMode: { type: String },
  teamMode: { type: String },
  date: { type: String },
  time: { type: String },
  entryFees: { type: Number },
  prizePool: { type: Number },
  map: { type: String },
  maxPlayers: { type: Number },
  firstPrize: { type: Number },
  roomId: { type: String },
  roomPassword: { type: String },
  secondPrize: { type: Number },
  thirdPrize: { type: Number },

  // ✅ Store rules as an array instead of single string
  rules: {
    type: [String],
    default: [
      'Use of hacks, cheats, or exploits will lead to permanent ban.',
      'Players must join the room before match start time.',
      'Team killing or intentional sabotage is strictly prohibited.',
      'Respect all players and maintain sportsmanship.',
      'Organizer’s decision will be final in case of disputes.'
    ]
  },

  matchImageUrl: { type: String },

  status: {
    type: String,
    enum: ['upcoming', 'live', 'completed', 'available'],
    default: 'upcoming'
  },
  isCompleted: { type: Boolean, default: false },
  completedAt: { type: Date },

  winners: [
    {
      name: String,
      FreeFireUID: String,
      prize: Number,
      position: Number
    }
  ],

  players: [
    {
      userId: String,
      name: String,
      FreeFireUID: String,
      slot: Number
    }
  ],

  isFull: { type: Boolean, default: false }
});

module.exports = mongoose.model('Tournament', tournamentSchema);
