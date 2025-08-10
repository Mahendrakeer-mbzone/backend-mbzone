const express = require('express');
const { createRazorpayOrder, verifyAndAddToWallet, getMyWallet } = require('../controllers/WalletController.js');
const { withdrawRequest,getPendingWithdrawRequests,getApprovedWithdrawRequests ,getRejectedWithdrawRequests,updateWithdrawStatus} = require('../controllers/withdrawController');

const router = express.Router();

router.post('/create', createRazorpayOrder);     // Razorpay order
router.post('/verify', verifyAndAddToWallet); // Payment success + update wallet
router.get('/fetch/:id', getMyWallet);


router.post('/withdraw', withdrawRequest); // user 
router.put('/withdraw/update/:id', updateWithdrawStatus)
router.get('/withdraw/rejected', getRejectedWithdrawRequests)
router.get('/withdraw/pending', getPendingWithdrawRequests)
router.get('/withdraw/approved', getApprovedWithdrawRequests)




module.exports = router;
