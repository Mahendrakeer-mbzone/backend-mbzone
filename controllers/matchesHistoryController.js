// controllers/matchesHistoryController.js
const MatchesHistory = require('../models/matchesHistory');

const getUserMatchesHistory = async (req, res) => {
    try {
        const { userId } = req.query; // Or req.body, depending on how you send it

        const matches = await MatchesHistory.find({
            "winners.user": userId
        })
            .populate('tournamentId', 'title gameMode') // Add fields you want from Tournament
            .sort({ completedAt: -1 });

        res.status(200).json({
            success: true,
            count: matches.length,
            data: matches,
        });
    } catch (error) {
        console.error("Error fetching match history:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

module.exports = { getUserMatchesHistory }