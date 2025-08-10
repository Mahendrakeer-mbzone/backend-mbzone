const twilio = require('twilio');
const otpGenerator = require('otp-generator');
require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

const sendOtp = async (phone) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // ✅ Only 6-digit numeric OTP

  const message = `Your MBZone OTP is ${otp}`;

  await client.messages.create({
    body: message,
    from: twilioPhone,
    to: `+91${phone}`,
  });

  return otp;
};

module.exports = sendOtp;
