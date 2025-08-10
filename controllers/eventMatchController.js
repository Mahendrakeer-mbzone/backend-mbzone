const Event = require("../models/eventModel");
const EventMatch = require("../models/eventMatchModel");

// Utility to chunk array into groups of 12
const chunkArray = (arr, size) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
        chunks.push(arr.slice(i, i + size));
    }
    return chunks;
};

const autoGenerateMatches = async (req, res) => {
    try {
        const { eventId, baseStartTime } = req.body;

        if (!eventId || !baseStartTime) {
            return res.status(400).json({ success: false, message: "Event ID and baseStartTime are required." });
        }

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found." });
        }

        const joinedTeams = event.joinedTeams || [];
        if (joinedTeams.length < 1) {
            return res.status(400).json({ success: false, message: "No teams joined in the event." });
        }

        const teamChunks = chunkArray(joinedTeams, 12); // 12 teams per match
        const matchDocs = [];

        const matchGap = 40 * 60 * 1000; // 40 minutes in ms
        const baseTime = new Date(baseStartTime);

        for (let i = 0; i < teamChunks.length; i++) {
            const chunk = teamChunks[i];
            const teamIds = [];

            // We only store IDs here. You must store Teams in their own collection for real ObjectIds.
            for (let team of chunk) {
                teamIds.push(team._id);
            }

            const matchStartTime = new Date(baseTime.getTime() + i * matchGap);

            const match = new EventMatch({
                eventId: event._id,
                round: 1,
                title:event.title,
                matchNumber: i + 1,
                teams: teamIds,
                map: event.map,
                imageUrl: event.imageUrl,
                maxPlayers: event.maxTeams || 48,
                mode: "Squad",
                startTime: matchStartTime,
                status: "upcoming",
                roomDetails: {
                    roomId: "",
                    password: "",
                    visibleAt: new Date(matchStartTime.getTime() - 5 * 60 * 1000), // Show 5 mins before
                },
            });

            matchDocs.push(match);
        }

        await EventMatch.insertMany(matchDocs);

        res.status(201).json({
            success: true,
            message: `${matchDocs.length} matches generated successfully.`,
            matches: matchDocs,
        });

    } catch (err) {
        console.error("Match Generation Error:", err);
        res.status(500).json({
            success: false,
            message: "Server error during match generation.",
        });
    }
};


// @desc    Get all matches for a specific event
// @route   GET /events/:eventId/matches
// @access  Admin / Private
const getEventMatchesByEventId = async (req, res) => {
    const { eventId } = req.params;

    try {
        const matches = await EventMatch.find({ eventId }).sort({ startTime: 1 });

        res.status(200).json({
            success: true,
            matches,
        });
    } catch (err) {
        console.error('Error fetching event matches:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching event matches',
        });
    }
};



const getMyMatchesForLeader = async (req, res) => {
  try {
    const userId = req.query.userId; // 🔁 Get userId from query

    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const events = await Event.find({
      "joinedTeams.leader.userId": userId
    });

    const myTeamIds = [];

    events.forEach(event => {
      event.joinedTeams.forEach(team => {
        if (String(team.leader.userId) === String(userId)) {
          myTeamIds.push(team._id);
        }
      });
    });

    const matches = await EventMatch.find({
      teams: { $in: myTeamIds }
    }).sort({ startTime: 1 });

    res.status(200).json({ success: true, matches });
  } catch (err) {
    console.error("Error fetching my matches:", err);
    res.status(500).json({ success: false, message: "Server error while fetching matches" });
  }
};




module.exports = { getEventMatchesByEventId,getMyMatchesForLeader, autoGenerateMatches };
