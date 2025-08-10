const { default: mongoose } = require('mongoose');
const MatchesHistory = require('../models/matchesHistory');
const Tournament = require('../models/tournamentModel');
const Wallet = require('../models/Wallet');

const getAllTournaments = async (req, res) => {
    try {
        const tournaments = await Tournament.find();

        if (tournaments.length === 0) {
            return res.status(404).json({ message: "No tournaments available" });
        }

        res.status(200).json(tournaments);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch tournaments", error });
    }
};

const joinTournament = async (req, res) => {
    try {
        const { userId, name, FreeFireUID } = req.body;
        const tournamentId = req.params.id;

        if (!userId || !name || !FreeFireUID) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const tournament = await Tournament.findById(tournamentId);
        if (!tournament) {
            return res.status(404).json({ success: false, message: 'Tournament not found' });
        }

        const teamSizeMap = {
            solo: 1,
            duo: 2,
            squad: 4,
        };

        const teamSize = teamSizeMap[tournament.teamMode.toLowerCase()] || 1;

        // Tournament full check
        const maxSlots = tournament.maxPlayers / teamSize;
        const currentSlotCount = Math.ceil(tournament.players.length / teamSize);
        if (currentSlotCount >= maxSlots) {
            return res.status(400).json({ success: false, message: 'Tournament is full' });
        }

        const alreadyJoined = tournament.players.find(p => p.userId.toString() === userId.toString());
        if (alreadyJoined) {
            return res.json({
                success: true,
                message: 'You have already joined this tournament',
                slot: alreadyJoined.slot,
            });
        }

        const wallet = await Wallet.findOne({ user: userId });
        if (!wallet) {
            return res.status(404).json({ success: false, message: 'Wallet not found' });
        }

        const entryFee = tournament.entryFees;
        if (wallet.balance < entryFee) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient wallet balance',
                redirectTo: 'AddMoney',
                requiredAmount: entryFee - wallet.balance,
            });
        }

        // 🧠 Slot Logic
        const slotCounts = {};
        for (let player of tournament.players) {
            if (!slotCounts[player.slot]) {
                slotCounts[player.slot] = 0;
            }
            slotCounts[player.slot]++;
        }

        let assignedSlot = null;
        for (let i = 1; i <= maxSlots; i++) {
            if (!slotCounts[i] || slotCounts[i] < teamSize) {
                assignedSlot = i;
                break;
            }
        }

        if (!assignedSlot) {
            return res.status(400).json({ success: false, message: 'All slots are full' });
        }

        tournament.players.push({
            userId,
            name,
            FreeFireUID,
            slot: assignedSlot,
            joinedAt: new Date(),
        });

        wallet.balance -= entryFee;
        await wallet.save();
        await tournament.save();

        return res.json({
            success: true,
            message: 'Successfully joined tournament',
            slot: assignedSlot,
            userId,
        });

    } catch (error) {
        console.error('Join Tournament Error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error while joining tournament',
        });
    }
};

const getMyJoinedTournaments = async (req, res) => {
    const userId = req.params.id;

    try {
        const tournaments = await Tournament.find({
            'players.userId': userId,
            status: { $in: ['upcoming', 'available', 'live'] }, // ✅ filter by allowed statuses
        });

        res.status(200).json({ success: true, myTournaments: tournaments });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: 'Error fetching my tournaments',
            error,
        });
    }
};

const getUserMatchHistory = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);

    // ✅ Get all completed or cancelled matches
    const matches = await MatchesHistory.find({
      status: { $in: ['completed', 'cancelled'] },
    });

    // ✅ Build user's match history
    const userMatches = matches
      .filter(match =>
        match.winners.some(w => new mongoose.Types.ObjectId(w.user).equals(userObjectId))
      )
      .map(match => {
        const winner = match.winners.find(w => new mongoose.Types.ObjectId(w.user).equals(userObjectId));
        return {
          tournamentId: match.tournamentId,
          roomName: match.roomName,
          gameMode: match.gameMode,
          teamMode: match.teamMode,
          date: match.date,
          time: match.time,
          map: match.map,
          status: match.status,
          prizePool: match.prizePool,
          userRank: winner?.position || null,
          userPrize: winner?.prize || 0,
          result: winner ? `Rank ${winner.position}` : 'No Rank Achieved',
        };
      });

    res.status(200).json({ success: true, data: userMatches });
  } catch (error) {
    console.error('❌ Error fetching user match history:', error);
    res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};


module.exports = { getAllTournaments, getUserMatchHistory, joinTournament, getMyJoinedTournaments };
