const express = require("express");
const router = express.Router();
const {
  autoGenerateMatches,
  getEventMatchesByEventId,
  getMyMatchesForLeader
} = require("../controllers/eventMatchController");

// POST: Generate Matches
router.post("/generate", autoGenerateMatches);

// GET: All Matches for Event
router.get("/:eventId/matches", getEventMatchesByEventId);
router.get("/my-matches", getMyMatchesForLeader);


module.exports = router;
