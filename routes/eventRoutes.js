const express = require('express');
const router = express.Router();
const {createEvent,getAllEvents,getEventById,joinEvent,deleteTeamsByPoints, addPointToTeam} = require('../controllers/eventController');

// ✅ Create Event (Admin Only)
router.post('/create',createEvent);

// ✅ Get All Events
router.get('/', getAllEvents);

// ✅ Get Event by ID
router.get('/:id', getEventById);
router.post("/:eventId/join",joinEvent);
router.patch('/:eventId/update-point', addPointToTeam);
router.delete('/:eventId/delete-teams/:points', deleteTeamsByPoints);



module.exports = router;
