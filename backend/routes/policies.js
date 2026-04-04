const purchasePolicy = useCallback(async (policyData) => {
  const { premium, peak_booster, zone_risk_score, zone, plan } = policyData;
  const mockPolicy = {
    id: 'POL-' + Date.now(),
    plan: plan || 'Pro',
    premium: premium,              // ✅ real ML premium
    peak_booster: peak_booster || false,
    zone_risk_score: zone_risk_score || 62,
    zone: zone || 'Andheri',
    start_date: new Date().toISOString(),
    end_date: new Date(Date.now() + 7 * 86400000).toISOString(),
    coverage_limit: 600,
    status: 'active',
  };
  dispatch({ type: 'SET_POLICY', payload: mockPolicy });
  // ...
}, []);