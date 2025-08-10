const express = require('express');
const router = express.Router();
const { createSupportHelp, getAllSupportHelps } = require('../controllers/supportHelpController');

// Public route - Submit support request
router.post('/', createSupportHelp);

// Admin route - Get all support requests
router.get('/admin', getAllSupportHelps);

module.exports = router;
