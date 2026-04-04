import express from 'express';
import cors from 'cors';
import riskRoutes from './routes/risk.js';
import triggerRoutes from './routes/triggers.js';
import claimRoutes from './routes/claims.js';
import authRoutes from './routes/auth.js';
import { claimsDB } from './database.js';

const app = express();
app.use(cors());
app.use(express.json());

// Logger
app.use((req, res, next) => {
  console.log(`👉 ${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/risk', riskRoutes);
app.use('/api/triggers', triggerRoutes);
app.use('/api/claim', claimRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('EarnGuard AI Backend Running 🚀');
});

// ==============================
// 🔁 AUTO TRIGGER ENGINE (no hardcoded "Chennai")
// ==============================
const DEFAULT_ZONE = process.env.DEFAULT_ZONE || 'Andheri';
let lastTriggerTime = 0;

function triggerClaim(type, amount, zone) {
  const newClaim = {
    id: Date.now(),
    type: type,
    payout: amount,
    status: "paid",
    date: new Date().toISOString(),
    location: zone,   // use the passed zone
  };
  claimsDB.unshift(newClaim);
  console.log(`💸 AUTO CLAIM SAVED for ${zone}:`, newClaim);
}

setInterval(async () => {
  console.log("🔄 Checking triggers...");
  try {
    // Simulate rainfall (0-100 mm)
    const rainfall = Math.floor(Math.random() * 100);
    // Simulate platform outage (5% chance)
    const platformOnline = Math.random() > 0.05;
    // Simulate curfew (5% chance)
    const curfewActive = Math.random() < 0.05;

    console.log(`🌧 Rain: ${rainfall}mm | Platform online: ${platformOnline} | Curfew: ${curfewActive}`);

    // Prevent spamming: at least 30 seconds between auto claims
    if (Date.now() - lastTriggerTime < 30000) return;

    if (rainfall > 70) {
      triggerClaim("heavy_rain", 250, DEFAULT_ZONE);
      lastTriggerTime = Date.now();
    } else if (!platformOnline) {
      triggerClaim("platform_outage", 150, DEFAULT_ZONE);
      lastTriggerTime = Date.now();
    } else if (curfewActive) {
      triggerClaim("curfew", 300, DEFAULT_ZONE);
      lastTriggerTime = Date.now();
    }
  } catch (err) {
    console.error("❌ Trigger error:", err.message);
  }
}, 10000); // check every 10 seconds

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔁 Auto‑trigger engine active – default zone: ${DEFAULT_ZONE}`);
});