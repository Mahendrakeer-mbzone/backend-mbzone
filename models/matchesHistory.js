const mongoose = require('mongoose');

const matchesHistorySchema = new mongoose.Schema({
  tournamentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament' },
  roomName: String,
  gameMode: String,
  teamMode: String,
  date: String,
  time: String,
  entryFees: Number,
  prizePool: Number,
  map: String,
  maxPlayers: Number,
  firstPrize: Number,
  secondPrize: Number,
  thirdPrize: Number,
   status: {
    type: String,
    enum: ['completed', 'cancelled'],
    required: true,
  },
  winners: [
    {
      name: String,
      FreeFireUID: String,
      prize: Number,
      position: Number,
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }
  ],
  completedAt: Date,
});

module.exports = mongoose.model('MatchesHistory', matchesHistorySchema);
