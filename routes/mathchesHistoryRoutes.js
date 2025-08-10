// routes/matchesHistoryRoutes.js
const express = require('express');
const router = express.Router();
const { getUserMatchesHistory } = require('../controllers/matchesHistoryController');

router.get('/my-history', getUserMatchesHistory);

module.exports = router;
