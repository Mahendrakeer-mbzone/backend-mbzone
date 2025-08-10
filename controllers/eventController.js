const Event = require('../models/eventModel');

// ✅ Create New Event
const createEvent = async (req, res) => {
    try {
        const event = await Event.create(req.body);
        res.status(201).json({ success: true, message: "Event created successfully", event });
    } catch (err) {
        console.error("❌ Event creation failed:", err.message);
        res.status(500).json({ success: false, message: "Event creation failed", error: err.message });
    }
};

// ✅ Get All Events (optional)
const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, events });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to fetch events", error: err.message });
    }
};

// ✅ Get Single Event by ID (optional)
const getEventById = async (req, res) => {
    try {
        const eventId = req.params.id;
       
        console.log("eventId here", eventId)
        const event = await Event.findById(eventId);
        console.log(event)

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }


        res.status(200).json({ success: true, event });
    } catch (err) {
        console.error("❌ Error fetching event:", err);
        res.status(500).json({ success: false, error: err.message });
    }
};


// POST /api/events/:eventId/join
const joinEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const {
            teamName,
            leader,        // ✅ Fixed: Should be `leader`, not `teamLeader`
            firstPlayer,
            secondPlayer,
            thirdPlayer,
            teamAvtarImage
        } = req.body;

        console.log("Joining Team:", {
            teamName,
            leader,
            firstPlayer,
            secondPlayer,
            thirdPlayer,
            teamAvtarImage
        });

        // Validate leader info
        if (!leader || !leader.userId || !leader.name || !leader.freeFireUID) {
            return res.status(400).json({ error: "Team leader details are incomplete" });
        }

        // Fetch event
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }

        // Check if event is full
        if (event.joinedTeams.length >= event.maxTeams) {
            return res.status(400).json({ error: "Event is full" });
        }

        // Check if team name is already taken
        const isDuplicate = event.joinedTeams.find(team => team.teamName === teamName);
        if (isDuplicate) {
            return res.status(400).json({ error: "Team name already taken" });
        }

        // Create new team object
        const newTeam = {
            teamName,
            leader: {
                userId: leader.userId,
                name: leader.name,
                freeFireUID: leader.freeFireUID,
            },
            firstPlayer,
            secondPlayer,
            thirdPlayer,
            teamAvtarImage,
        };

        // Add team to event
        event.joinedTeams.push(newTeam);
        await event.save();

        return res.status(200).json({
            message: "Team joined successfully",
            team: newTeam
        });

    } catch (err) {
        console.error("❌ joinEvent Error:", err);
        return res.status(500).json({ error: err.message });
    }
};

const addPointToTeam = async (req, res) => {
    const { eventId } = req.params;
    const { teamId, type } = req.body; // ⬅️ added "type"

    try {
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        const team = event.joinedTeams.id(teamId);
        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        if (type === 'add') {
            team.points = (team.points || 0) + 1;
        } else if (type === 'subtract') {
            team.points = Math.max(0, (team.points || 0) - 1); // prevent negative
        } else {
            return res.status(400).json({ message: "Invalid type, use 'add' or 'subtract'" });
        }

        await event.save();
        res.status(200).json({ message: "Point updated successfully", team });
    } catch (err) {
        console.error("❌ Error in addPointToTeam:", err);
        res.status(500).json({ message: err.message });
    }
};

const deleteTeamsByPoints = async (req, res) => {
    const { eventId, points } = req.params;

    try {
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        const originalCount = event.joinedTeams.length;

        // Filter out teams with the specified points
        event.joinedTeams = event.joinedTeams.filter(
            team => (team.points || 0) != parseInt(points)
        );

        await event.save();

        const deletedCount = originalCount - event.joinedTeams.length;

        res.status(200).json({
            success: true,
            message: `Deleted ${deletedCount} team(s) with ${points} points.`,
        });
    } catch (err) {
        console.error('❌ Error deleting teams by points:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};


module.exports = { getAllEvents, createEvent, getEventById, joinEvent, addPointToTeam, deleteTeamsByPoints }