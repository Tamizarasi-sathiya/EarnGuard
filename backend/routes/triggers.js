// backend/routes/triggers.js
import express from 'express';
import { claimsDB } from '../database.js';

const router = express.Router();

// Mock data for outage/curfew status (you can also store in database)
let outage = false;
let curfew = false;

router.get('/outage', (req, res) => res.json({ outage }));
router.get('/curfew', (req, res) => res.json({ curfew }));

// Simulate a trigger (called by frontend)
router.post('/simulate', (req, res) => {
  const { triggerType, zone } = req.body;  // ❌ Removed default 'Chennai'

  // ❌ If zone is missing, return an error instead of defaulting
  if (!zone) {
    return res.status(400).json({ error: 'Zone is required' });
  }

  // Define payouts (same as in claims)
  let payout = 0;
  switch (triggerType) {
    case 'heavy_rain': payout = 246; break;
    case 'platform_outage': payout = 123; break;
    case 'curfew': payout = 328; break;
    default: payout = 200;
  }

  const newClaim = {
    id: Date.now(),
    type: triggerType,
    payout,
    status: 'paid',
    date: new Date().toISOString(),
    location: zone   // ✅ Use the passed zone
  };
  claimsDB.unshift(newClaim);
  res.json(newClaim);
});

export default router;