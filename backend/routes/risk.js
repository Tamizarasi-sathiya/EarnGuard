import express from 'express';
import axios from 'axios';

const router = express.Router();

// Hyper-local risk factors per zone (mock data for demo)
const zoneRiskFactors = {
  Andheri: { waterLogging: 0.8, traffic: 0.7, crowd: 0.6, historicalClaims: 5 },
  Velachery: { waterLogging: 0.9, traffic: 0.8, crowd: 0.7, historicalClaims: 8 },
  Bandra: { waterLogging: 0.3, traffic: 0.5, crowd: 0.6, historicalClaims: 2 },
  Kurla: { waterLogging: 0.7, traffic: 0.6, crowd: 0.5, historicalClaims: 4 },
  'T Nagar': { waterLogging: 0.4, traffic: 0.8, crowd: 0.9, historicalClaims: 6 },
  Powai: { waterLogging: 0.5, traffic: 0.4, crowd: 0.5, historicalClaims: 3 },
  Borivali: { waterLogging: 0.2, traffic: 0.3, crowd: 0.3, historicalClaims: 1 },
  Thane: { waterLogging: 0.6, traffic: 0.5, crowd: 0.4, historicalClaims: 3 },
  'Navi Mumbai': { waterLogging: 0.3, traffic: 0.4, crowd: 0.3, historicalClaims: 2 },
};

// Call real ML model (Flask)
async function getMLRiskScore(factors) {
  try {
    const response = await axios.post('http://localhost:5001/predict-risk', {
      waterLogging: factors.waterLogging,
      traffic: factors.traffic,
      crowd: factors.crowd,
      historicalClaims: factors.historicalClaims,
    });
    return response.data.risk;
  } catch (error) {
    console.error("ML model error, using fallback:", error.message);
    // fallback to weighted formula
    return (factors.waterLogging * 40) +
           (factors.traffic * 25) +
           (factors.crowd * 20) +
           (factors.historicalClaims * 3);
  }
}

// Predictive weather multiplier (mock forecast)
function getPredictiveWeatherMultiplier(zone) {
  const rainyZones = ['Andheri', 'Velachery', 'Kurla'];
  const heatwaveZones = ['T Nagar', 'Bandra'];
  if (rainyZones.includes(zone)) return 1.45;
  if (heatwaveZones.includes(zone)) return 1.25;
  return 1.0;
}

// Dynamic coverage hours based on weather
function getDynamicCoverageHours(zone, weatherMultiplier) {
  let startHour = 9;
  let endHour = 22;
  if (weatherMultiplier > 1.3) endHour = 23;
  if (weatherMultiplier === 1.25) startHour = 7;
  return `${startHour}:00-${endHour}:00`;
}

// Premium calculation
function calculatePremium(riskScore, weatherMultiplier) {
  const BASE_RATE = 39;
  return Math.round(BASE_RATE * (1 + riskScore / 100) * weatherMultiplier);
}

router.get('/live', async (req, res) => {
  let rawZone = req.query.zone || 'Andheri';
  
  // Case‑insensitive zone matching
  const zoneKeys = Object.keys(zoneRiskFactors);
  const matchedKey = zoneKeys.find(
    key => key.toLowerCase() === rawZone.trim().toLowerCase()
  );
  const zone = matchedKey || rawZone;
  
  const factors = zoneRiskFactors[zone];
  if (!factors) {
    console.error(`Zone not found: "${rawZone}" (normalized to "${zone}")`);
    return res.status(404).json({ error: `Zone not found: ${rawZone}` });
  }

  // 1. Real ML risk score
  const riskScore = await getMLRiskScore(factors);

  // 2. Predictive weather multiplier
  const weatherMultiplier = getPredictiveWeatherMultiplier(zone);

  // 3. Dynamic coverage hours
  const coverageHours = getDynamicCoverageHours(zone, weatherMultiplier);

  // 4. Premium
  const premium = calculatePremium(riskScore, weatherMultiplier);

  // 5. Build allZones array for frontend grid (using ML for each)
  const allZones = await Promise.all(
    Object.keys(zoneRiskFactors).map(async (name) => {
      const f = zoneRiskFactors[name];
      const score = await getMLRiskScore(f);
      return {
        name,
        waterLogging: f.waterLogging,
        traffic: f.traffic,
        crowd: f.crowd,
        historicalClaims: f.historicalClaims,
        riskScore: Math.round(score),
      };
    })
  );

  res.json({
    zone,
    risk: Math.round(riskScore),
    premium,
    weatherMultiplier,
    coverageHours,
    predictiveAlert: weatherMultiplier > 1.2 ? "⚠️ Heavy rain expected in 6h – coverage extended." : null,
    zoneFactors: factors,
    allZones,
  });
});

export default router;