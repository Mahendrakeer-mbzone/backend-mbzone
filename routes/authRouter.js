const express = require('express');
const router = express.Router();
const {
  sendOtps,
  verifyOtpForLogin,
  updateUserProfile,
  verifyOtpAndRegister,
} = require('../controllers/authControllers');
const { getUserNotifications, markNotificationAsRead } = require('../controllers/adminNotificationController');
const { protect } = require('../config/protecter');

// OTP Routes
router.post('/sendOtp', sendOtps);           // Phone number se OTP bhejna
router.post('/verifyOtpLogin', verifyOtpForLogin);        // OTP verify karna
router.post('/verifyOtpRegister', verifyOtpAndRegister);        // OTP verify karna
router.get("/notifications",protect, getUserNotifications);
router.patch("/notifications/:id/read", protect, markNotificationAsRead);

// Auth Routes
// router.post('/register', registerUser);      // Register with phone + OTP
// router.post('/login', loginUser);            // Login with phone + OTP

// User Profile Update
router.put('/update', updateUserProfile);    // Profile update

module.exports = router;
