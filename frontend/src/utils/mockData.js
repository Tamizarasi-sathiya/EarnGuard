// ── Rider UI helpers (real ML for risk/premium, these are just display helpers) ──

export const MOCK_USER = {
  id: 'usr_001',
  phone: '9876543210',
  name: 'Ravi Kumar',
  vehicle_type: 'Two-Wheeler',
  avg_daily_earnings: 820,
  zone: null,                     // ✅ No default – force real selection
  created_at: '2025-03-01T00:00:00Z',
};

export const MOCK_POLICY = {
  id: 'POL-2025-0342',
  user_id: 'usr_001',
  start_date: new Date().toISOString().split('T')[0],
  end_date: new Date(Date.now() + 7*86400000).toISOString().split('T')[0],
  premium: 79,
  status: 'active',
};

export const getRiskLabel = (score) => {
  if (score < 40) return { label: 'Low', cls: 'risk-low' };
  if (score < 70) return { label: 'Medium', cls: 'risk-medium' };
  return { label: 'High', cls: 'risk-high' };
};

export const TRIGGER_ICONS = {
  heavy_rain: '🌧️',
  platform_outage: '📵',
  curfew: '🚧',
  traffic_surge: '🚗',
  pollution_spike: '🌫',
};

// ── Admin Dashboard Mock Data ──
export const MOCK_ADMIN_METRICS = { /* ... same as before ... */ };
export const MOCK_FRAUD_CLAIMS = [ /* ... same ... */ ];
export const MOCK_TRIGGER_EVENTS = [ /* ... same ... */ ];
export const MOCK_EARNINGS_CHART = { /* ... same ... */ };
export const MOCK_PREDICTIVE_CHART = { /* ... same ... */ };
export const MOCK_TRIGGER_PERFORMANCE = { /* ... same ... */ };

// Simple premium calculator for onboarding preview (not used in actual pricing – that comes from ML)
export const calcPremium = (riskScore, peakBooster, zone) => {
  const base = 49;
  const weatherLoad = Math.round((riskScore / 100) * 30);
  const zoneLoad = zone?.includes('Andheri') ? 6 : 4;
  const boosterLoad = peakBooster ? 12 : 0;
  const total = base + weatherLoad + zoneLoad + boosterLoad;
  return { base, weatherLoad, zoneLoad, boosterLoad, total };
};