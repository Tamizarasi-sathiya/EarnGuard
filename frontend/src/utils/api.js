import axios from "axios";

const BASE_URL = "http://localhost:4000/api";

export const getRiskData = async (zoneName = "Andheri") => {
  try {
    const res = await axios.get(`${BASE_URL}/risk/live`, {
      params: { zone: zoneName }
    });
    // Backend already returns { ...zoneData, allZones }
    return res.data;
  } catch (error) {
    console.error("getRiskData error:", error);
    // Fallback to avoid breaking UI
    return {
      zone: zoneName,
      risk: 62,
      premium: 49,
      weatherMultiplier: 1.0,
      zoneFactors: { waterLogging: 0.3, traffic: 0.5, crowd: 0.4, historicalClaims: 5 },
      allZones: [
        { name: "Andheri", riskScore: 45 }, { name: "Velachery", riskScore: 80 },
        { name: "Bandra", riskScore: 38 }, { name: "Kurla", riskScore: 65 },
        { name: "T Nagar", riskScore: 70 }, { name: "Powai", riskScore: 50 },
        { name: "Borivali", riskScore: 30 }, { name: "Thane", riskScore: 55 },
        { name: "Navi Mumbai", riskScore: 35 }
      ],
      weather: { temperature: 28, aqi: 120 }
    };
  }
};

export const getClaims = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/claim`);
    return res.data;
  } catch (error) {
    console.error("getClaims error:", error);
    return [];
  }
};

export const checkTrigger = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/triggers/check`);
    return res.data;
  } catch (error) {
    console.error("checkTrigger error:", error);
    return { triggered: false };
  }
};

export const autoClaim = async (triggerType) => {
  try {
    const res = await axios.post(`${BASE_URL}/claim/auto`, { triggerType });
    return res.data;
  } catch (error) {
    console.error("autoClaim error:", error);
    return { payout: 246, message: "Mock payout (backend offline)" };
  }
};
