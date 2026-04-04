import express from 'express';

const router = express.Router();

router.get('/profile', (req, res) => {
  res.json({ name: "Demo User" });
});

export default router;