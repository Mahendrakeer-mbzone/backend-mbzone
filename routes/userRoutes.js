const express = require('express');
const router = express.Router();
const {
  getAllTournaments,
  joinTournament,
  getMyJoinedTournaments,
  getUserMatchHistory,
//   getMyHistory
} = require('../controllers/userCountrollers');

// Get all tournaments
router.get('/', getAllTournaments);  // right
router.post('/:id/join',joinTournament); // right
router.get('/joined/:id', getMyJoinedTournaments);
router.post('/history', getUserMatchHistory);
// Get tournaments joined by user
// router.get('/:id/joined', getMyJoinedTournaments);

// Get tournament history of user
// router.get('/:id/history', getMyHistory);
// GET /api/users/:userId                         getUserProfile
// PUT /api/users/:userId                         updateUserProfile
// GET /api/notifications/:userId                 getUserNotifications
// GET /api/users/:userId/rewards
module.exports = router;
