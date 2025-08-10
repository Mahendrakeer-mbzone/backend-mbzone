const WithdrawRequest = require('../models/withdrawRequest');
const User = require('../models/User');
const Wallet = require('../models/Wallet');

const withdrawRequest = async (req, res) => {
    const { userId, method, receiver, bank, amount, phoneNumber } = req.body;
    console.log(req.body)

    if (!userId || !phoneNumber || !method || !receiver || !amount) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        // Find user securely
        const user = await User.findOne({ _id: userId, phone: phoneNumber });
        if (!user) {
            return res.status(404).json({ error: 'User not found or phone number mismatch' });
        }

        // Get user's wallet
        const mywallet = await Wallet.findOne({ user: userId });
        if (!mywallet) {
            return res.status(404).json({ success: false, message: "Wallet not found" });
        }

        const balance = mywallet.balance;
        console.log("Current Balance:", balance);

        if (balance < amount) {
            return res.status(400).json({ error: "Insufficient wallet balance" });
        }

        // Deduct amount
        mywallet.balance -= amount;
        await mywallet.save(); // ✅ Save wallet after deduction

        // Create withdrawal request
        const newRequest = new WithdrawRequest({
            userId,
            method,
            receiver,
            bank,
            amount,
            phoneNumber,
            remarks,
            status: 'pending', // optional, good for tracking
        });

        await newRequest.save();

        return res.status(200).json({
            message: 'Withdraw request sent to admin for approval',
            request: newRequest,
            updatedBalance: mywallet.balance
        });

    } catch (error) {
        console.error('Withdraw error:', error);
        return res.status(500).json({ error: 'Server error' });
    }
};
const getPendingWithdrawRequests = async (req, res) => {
    try {
        const pendingRequests = await WithdrawRequest.find({ status: 'pending' }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: pendingRequests });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching pending requests", error: error.message });
    }
};
const getApprovedWithdrawRequests = async (req, res) => {
    try {
        const approvedRequests = await WithdrawRequest.find({ status: 'approved' }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: approvedRequests });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching approved requests", error: error.message });
    }
};
const getRejectedWithdrawRequests = async (req, res) => {
    try {
        const rejectedRequests = await WithdrawRequest.find({ status: 'rejected' }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: rejectedRequests });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching rejected requests", error: error.message });
    }
};

const updateWithdrawStatus = async (req, res) => {
    const requestId = req.params.id;
    const { status } = req.body;

    console.log("Updating ID:", requestId);

    if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    try {
        const updated = await WithdrawRequest.findByIdAndUpdate(
            requestId,
            { status },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ success: false, message: "Withdraw request not found" });
        }

        res.status(200).json({
            success: true,
            message: `Withdraw request ${status} successfully`,
            data: updated
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating status", error: error.message });
    }
};


module.exports = { withdrawRequest, updateWithdrawStatus, getRejectedWithdrawRequests, getPendingWithdrawRequests, getApprovedWithdrawRequests };
