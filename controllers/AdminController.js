const Wallet = require('../models/Wallet');
const Tournament = require("../models/tournamentModel");
const MatchesHistory = require('../models/matchesHistory');
const { default: mongoose } = require('mongoose');

// ✅ Create Tournament
const createTournament = async (req, res) => {
  try {
    const {
      roomName,
      gameMode,
      teamMode,
      date,
      time,
      entryFees,
      prizePool,
      map,
      maxPlayers,
      firstPrize,
      roomId,
      roomPassword,
      secondPrize,
      thirdPrize,
      rules,
      matchImageUrl,
      isCompleted = false,
      completedAt = null,
      players = [],
      isFull = false,
    } = req.body;

    const newTournament = new Tournament({
      roomName,
      gameMode,
      teamMode,
      date,
      time,
      entryFees,
      prizePool,
      map,
      maxPlayers,
      firstPrize,
      roomId,
      roomPassword,
      secondPrize,
      thirdPrize,
      rules,
      matchImageUrl,
      isCompleted,
      completedAt,
      players,
      isFull,
    });

    const savedTournament = await newTournament.save();
    res.status(201).json({ success: true, tournament: savedTournament });
  } catch (error) {
    console.error("Error creating tournament:", error);
    res.status(500).json({ success: false, message: "Failed to create tournament", error });
  }
};

// ✅ Update Tournament and Save to History if Completed
const updateTournament = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  try {
    const previousTournament = await Tournament.findById(id);
    if (!previousTournament) {
      return res.status(404).json({ success: false, message: "Tournament not found" });
    }

    const updatedTournament = await Tournament.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    console.log("update fields", updateData)

    // Only proceed if tournament was just marked completed
    if (!previousTournament.isCompleted && updatedTournament.isCompleted) {
      const winnersInput = updateData.winners; // [{ name, prize, position, FreeFireUID }]
      const players = previousTournament.players;

      const historyWinners = [];

      for (const winner of winnersInput) {
        // Match by trimming UID
        const matchingPlayer = players.find(
          p => p.FreeFireUID.trim() === winner.FreeFireUID.trim()
        );

        if (!matchingPlayer) {
          console.warn(`⚠️ UID not found in players: `, winner);
          continue;
        }

        const userId = matchingPlayer.userId;
        if (!userId) {
          console.warn(`⚠️ userId not found in matched player: `, matchingPlayer);
          continue;
        }
        console.log("matchingplayerfind", matchingPlayer)

        console.log("useridwallet", userId)
        const userObjectId = new mongoose.Types.ObjectId(userId);
        let wallet = await Wallet.findOne({ user: userObjectId });
        console.log("wallets", wallet)

        if (wallet) {
          wallet.balance += Number(winner.prize || 0);

          wallet.transactions.push({
            type: 'add',
            amount: Number(winner.prize || 0),
            reason: `Prize for ${updatedTournament.roomName}`,
            matchId: updatedTournament._id.toString(),
          });

          await wallet.save();
        } else {
          console.warn(`⚠️ Wallet not found for user ${userId}`);
        }

        // Save for history
        historyWinners.push({
          name: winner.name,
          FreeFireUID: winner.FreeFireUID,
          prize: winner.prize,
          position: winner.position,
          user: userId,
        });
      }

      // Save history
      // Save history
      const historyData = {
        tournamentId: updatedTournament._id,
        roomName: updatedTournament.roomName,
        gameMode: updatedTournament.gameMode,
        teamMode: updatedTournament.teamMode,
        date: updatedTournament.date,
        time: updatedTournament.time,
        entryFees: updatedTournament.entryFees,
        prizePool: updatedTournament.prizePool,
        map: updatedTournament.map,
        status: updatedTournament.status, // ✅ fixed here
        maxPlayers: updatedTournament.maxPlayers,
        firstPrize: updatedTournament.firstPrize,
        secondPrize: updatedTournament.secondPrize,
        thirdPrize: updatedTournament.thirdPrize,
        winners: historyWinners,
        completedAt: new Date(),
      };


      await MatchesHistory.create(historyData);

      // ❗Uncomment this if you want to remove completed matches from active list
      await Tournament.findByIdAndDelete(updatedTournament._id);
    }

    res.status(200).json({ success: true, message: "Tournament updated successfully" });
  } catch (error) {
    console.error("Error updating tournament:", error);
    res.status(500).json({ success: false, message: "Failed to update tournament", error });
  }
};


// GET all players of a specific tournament
const playersList = async (req, res) => {
  const { tournamentId } = req.params;

  try {
    const tournament = await Tournament.findById(tournamentId);

    if (!tournament) {
      return res.status(404).json({ success: false, message: "Tournament not found" });
    }

    return res.status(200).json({
      success: true,
      players: tournament.players,
    });
  } catch (err) {
    console.error("Error fetching tournament players:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};



module.exports = { createTournament, updateTournament,playersList };
