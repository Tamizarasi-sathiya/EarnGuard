import express from 'express';
import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const client = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH
);

const otpStore = {};

router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;

  try {
    const otp = Math.floor(100000 + Math.random() * 900000);
    otpStore[phone] = otp;

    await client.messages.create({
      body: `Your GigSecure OTP is ${otp}`,
      from: process.env.TWILIO_PHONE,
      to: `+91${phone}`
    });

    res.json({ success: true, message: "OTP sent" });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false });
  }
});

router.post('/verify-otp', (req, res) => {
  const { phone, otp } = req.body;

  if (otpStore[phone] == otp) {
    delete otpStore[phone];
    return res.json({ success: true });
  }

  res.status(400).json({ success: false });
});

export default router;