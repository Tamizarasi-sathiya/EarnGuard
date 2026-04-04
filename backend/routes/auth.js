import express from 'express';

const router = express.Router();

// Mock: no OTP needed, just simulate success
router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  console.log(`📱 Mock OTP request for ${phone} – no OTP required`);
  res.json({ success: true, message: "OTP sent (mock)" });
});

router.post('/verify-otp', (req, res) => {
  const { phone, otp } = req.body;
  // Accept any OTP (or even no OTP check)
  console.log(`✅ Mock verify for ${phone} – always success`);
  res.json({ success: true });
});

export default router;