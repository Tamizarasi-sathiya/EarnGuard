import express from 'express';
import store from '../mocks/store.js';

const router = express.Router();

router.get('/metrics', (req, res) => {
  res.json({
    total_riders: store.users.length + 1000,
    active_policies: store.policies.length,
    fraud_flagged: 3
  });
});

export default router;