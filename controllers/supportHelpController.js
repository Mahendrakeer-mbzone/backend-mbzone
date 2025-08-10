const SupportHelp = require('../models/SupportHelp');

// POST: Submit support/help request
const createSupportHelp = async (req, res) => {
    try {
        console.log("Incoming body:", req.body);
const { username, email, message } = req.body;

        if (!username || !email || !message) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const newSupportHelp = await SupportHelp.create({
            username,
            email,
            message
        });

        res.status(201).json({
            success: true,
            message: 'Your message has been sent. Our team will contact you soon.',
            data: newSupportHelp
        });
    } catch (error) {
        console.error('Error in createSupportHelp:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.'
        });
    }
};

// GET: Fetch all support/help requests (for admin)
const getAllSupportHelps = async (req, res) => {
    try {
        const supportHelps = await SupportHelp.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: supportHelps
        });
    } catch (error) {
        console.error('Error in getAllSupportHelps:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again later.'
        });
    }
};

module.exports = { createSupportHelp, getAllSupportHelps };
