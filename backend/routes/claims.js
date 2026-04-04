import express from "express";
import { claimsDB } from "../database.js";

const router = express.Router();

// Helper: simulate external API calls
const mockWeatherAPI = () => {
  return Math.floor(Math.random() * 100);
};

const mockPlatformStatus = () => {
  return Math.random() > 0.2; // 80% online, 20% outage
};

const mockCurfewAPI = () => {
  return Math.random() > 0.85; // 15% chance curfew
};

// GET all claims (sorted newest first)
router.get("/", (req, res) => {
  const sortedClaims = [...claimsDB].sort((a, b) => new Date(b.date) - new Date(a.date));
  const safeClaims = sortedClaims.map(claim => ({
    ...claim,
    date: claim.date || new Date().toISOString(),
    location: claim.location || "Unknown"
  }));
  res.json(safeClaims);
});

// POST manual test claim (for demo) – now accepts zone
router.post("/auto", (req, res) => {
  const { triggerType, zone } = req.body;
  let payout = 0;
  let location = zone || "Unknown";
  
  switch(triggerType) {
    case "heavy_rain":
      payout = 250;
      break;
    case "platform_outage":
      payout = 150;
      break;
    case "curfew":
      payout = 300;
      break;
    case "heatwave":
      payout = 180;
      break;
    case "high_pollution":
      payout = 120;
      break;
    default:
      payout = 200;
  }

  const newClaim = {
    id: Date.now(),
    type: triggerType,
    payout,
    status: "paid",
    date: new Date().toISOString(),
    location: location
  };
  claimsDB.unshift(newClaim);
  res.json({ success: true, claim: newClaim });
});

// POST simulate real-time trigger – now accepts zone
router.post("/simulate", (req, res) => {
  const { triggerType, zone } = req.body;
  let payout = 0;
  let location = zone || "Unknown";
  let triggered = false;
  
  if (triggerType === "heavy_rain") {
    const rainfall = mockWeatherAPI();
    console.log(`🌧 Rain: ${rainfall} mm`);
    if (rainfall > 50) {
      payout = 250;
      triggered = true;
    }
  } else if (triggerType === "platform_outage") {
    const isOnline = mockPlatformStatus();
    console.log(`📱 Platform online: ${isOnline}`);
    if (!isOnline) {
      payout = 150;
      triggered = true;
    }
  } else if (triggerType === "curfew") {
    const curfewActive = mockCurfewAPI();
    console.log(`🚧 Curfew active: ${curfewActive}`);
    if (curfewActive) {
      payout = 300;
      triggered = true;
    }
  } else if (triggerType === "heatwave") {
    const temp = 40 + Math.floor(Math.random() * 10);
    console.log(`🔥 Temperature: ${temp}°C`);
    if (temp > 42) {
      payout = 180;
      triggered = true;
    }
  } else if (triggerType === "high_pollution") {
    const aqi = 300 + Math.floor(Math.random() * 200);
    console.log(`😷 AQI: ${aqi}`);
    if (aqi > 350) {
      payout = 120;
      triggered = true;
    }
  }

  if (!triggered) {
    return res.json({ success: false, message: "Trigger condition not met", payout: 0 });
  }

  const newClaim = {
    id: Date.now(),
    type: triggerType,
    payout,
    status: "paid",
    date: new Date().toISOString(),
    location: location
  };
  claimsDB.unshift(newClaim);
  console.log(`💸 AUTO CLAIM SAVED for ${location}:`, newClaim);
  res.json({ success: true, claim: newClaim });
});

// DELETE /reset - clear all claims (useful for testing)
router.delete("/reset", (req, res) => {
  claimsDB.length = 0;
  console.log("🧹 All claims cleared");
  res.json({ success: true, message: "All claims have been deleted" });
});

// GET trigger status (optional for frontend)
router.get("/status", (req, res) => {
  const rainfall = mockWeatherAPI();
  const platformOnline = mockPlatformStatus();
  const curfewActive = mockCurfewAPI();
  res.json({
    heavy_rain: { active: rainfall > 50, rainfall },
    platform_outage: { active: !platformOnline, online: platformOnline },
    curfew: { active: curfewActive }
  });
});

export default router;