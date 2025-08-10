const express = require('express');
const { createTournament, updateTournament,playersList } = require('../controllers/AdminController');
const { createNotification } = require('../controllers/adminNotificationController');
const router = express.Router();

router.post('/tournaments', createTournament);
router.put('/tournaments/:id', updateTournament);
router.post("/notifications", createNotification);
router.get('/tournaments/:tournamentId/players',playersList)





module.exports = router;
