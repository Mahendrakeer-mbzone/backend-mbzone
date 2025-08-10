const User = require('../models/User');
const Wallet = require('../models/Wallet');
const jwt = require('jsonwebtoken');
const sendOtp = require('../config/sendOtp');

const otpStore = {}; // In-memory OTP store

// ✅ Send OTP
const sendOtps = async (req, res) => {
  const { phone } = req.body;

  if (!phone || phone.length !== 10) {
    return res.status(400).json({ message: 'Invalid phone number' });
  }

  try {
    const otp = await sendOtp(phone);
    otpStore[phone] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 mins
    };

    res.json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('OTP Send Failed:', error);
    res.status(500).json({ message: 'Failed to send OTP' });
  }
};

// ✅ Login (only existing users)
const verifyOtpForLogin = async (req, res) => {
  const { phone, otp } = req.body;

  const savedOtp = otpStore[phone];
  if (!savedOtp || savedOtp.otp !== otp || Date.now() > savedOtp.expiresAt) {
    return res.status(401).json({ message: 'Invalid or expired OTP' });
  }

  try {
    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({ message: 'User not registered' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secretkey', {
      expiresIn: '7d',
    });

    const wallet = await Wallet.findOne({ user: user._id });
    // Inside login or register success


    delete otpStore[phone];

    res.json({
      message: 'Login successful',
      user,
      token,
      wallet,
    });
  } catch (error) {
    console.error('Login OTP Verify Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ Register New User (if not exists)
const verifyOtpAndRegister = async (req, res) => {
  const { phone, otp, name, email, FreeFireUID, profileImage } = req.body;

  const savedOtp = otpStore[phone];
  if (!savedOtp || savedOtp.otp !== otp || Date.now() > savedOtp.expiresAt) {
    return res.status(401).json({ message: 'Invalid or expired OTP' });
  }

  try {
    let existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ message: 'User already registered' });
    }

    // ✅ Create new user
    const newUser = new User({
      name,
      phone,
      email,
      FreeFireUID,
      profileImage,
    });

    await newUser.save();

    // ✅ Create wallet
    const wallet = new Wallet({
      user: newUser._id,
      balance: 0,
    });
    await wallet.save();


    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET || 'secretkey', {
      expiresIn: '7d',
    });

    delete otpStore[phone];


    res.status(201).json({
      message: 'Registration successful',
      user: newUser,
      token,
      wallet,
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ Update User Profile
const updateUserProfile = async (req, res) => {
  try {
    const { name, phone, email, FreeFireUID, profileImage, userId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.email = email || user.email;
    user.FreeFireUID = FreeFireUID || user.FreeFireUID;
    user.profileImage = profileImage || user.profileImage;

    const updatedUser = await user.save();
    const wallet = await Wallet.findOne({ user: updatedUser._id });

    res.status(200).json({
      message: 'Profile updated',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        phone: updatedUser.phone,
        email: updatedUser.email,
        FreeFireUID: updatedUser.FreeFireUID,
        profileImage: updatedUser.profileImage,
      },
      wallet,
    });
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  sendOtps,
  verifyOtpForLogin,
  verifyOtpAndRegister,
  updateUserProfile,
};
