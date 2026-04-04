// frontend/src/contexts/PolicyContext.jsx
import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { getClaims, autoClaim } from '../utils/api';

const PolicyContext = createContext(null);

const getSavedPolicy = () => {
  const saved = localStorage.getItem("activePolicy");
  return saved ? JSON.parse(saved) : null;
};

const initialState = {
  active: getSavedPolicy(),
  claims: [],
  notifications: [
    { id: 1, text: 'Welcome to EarnGuard! Your coverage is active.', read: false, time: 'now' },
  ],
  triggerInProgress: null,
};

function policyReducer(state, action) {
  switch (action.type) {
    case 'SET_POLICY':
      return { ...state, active: action.payload };
    case 'SET_CLAIMS':
      return { ...state, claims: action.payload };
    case 'ADD_CLAIM':
      return { ...state, claims: [action.payload, ...state.claims] };
    case 'TRIGGER_STARTED':
      return { ...state, triggerInProgress: action.payload };
    case 'TRIGGER_RESOLVED':
      return { ...state, triggerInProgress: null };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [{ ...action.payload, read: false, id: Date.now() }, ...state.notifications],
      };
    case 'MARK_READ':
      return {
        ...state,
        notifications: state.notifications.map(n => ({ ...n, read: true })),
      };
    default:
      return state;
  }
}

export function PolicyProvider({ children }) {
  const [state, dispatch] = useReducer(policyReducer, initialState);

  // Persist policy to localStorage
  useEffect(() => {
    if (state.active) {
      localStorage.setItem("activePolicy", JSON.stringify(state.active));
    } else {
      localStorage.removeItem("activePolicy");
    }
  }, [state.active]);

  // Load claims from backend
  const loadClaims = useCallback(async () => {
    try {
      const claimsData = await getClaims();
      const claimsArray = Array.isArray(claimsData) ? claimsData : [claimsData];

      const transformedClaims = claimsArray.map(claim => ({
        id: claim.id,
        trigger_type: claim.type,
        trigger_time: claim.date,
        lost_income_amount: claim.payout,
        payout_status: claim.status === 'paid' ? 'paid' : 'pending',
        fraud_flag: claim.fraud_flag || false,
        reason: `${claim.type?.replace(/_/g, ' ')} in ${claim.location}`,
        zone: claim.location,
        tx_id: `TX${claim.id}`,
        trigger_duration: '2 hrs',
      }));

      dispatch({ type: 'SET_CLAIMS', payload: transformedClaims });
    } catch (err) {
      console.error('Failed to load claims', err);
    }
  }, []);

  useEffect(() => {
    loadClaims();
    const interval = setInterval(loadClaims, 10000);
    return () => clearInterval(interval);
  }, [loadClaims]);

  // Simulate a trigger (auto‑claim)
  const simulateTrigger = useCallback(async (type, zone = 'Andheri') => {
    dispatch({ type: 'TRIGGER_STARTED', payload: { type, zone } });

    try {
      const result = await autoClaim(type);
      await loadClaims();
      dispatch({ type: 'TRIGGER_RESOLVED' });
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { text: `⚡ Auto-claim: ₹${result.payout} (${type.replace('_', ' ')})` }
      });
    } catch (err) {
      console.error('Trigger simulation failed', err);
      dispatch({ type: 'TRIGGER_RESOLVED' });
    }
  }, [loadClaims]);

  // Purchase policy – now accepts real premium and risk score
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

    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: { text: `✅ Policy activated! Weekly premium: ₹${premium}` }
    });
  }, []);

  const upgradePolicy = useCallback(async (newPlan, peakBooster) => {
    if (state.active) {
      const updated = {
        ...state.active,
        plan: newPlan,
        peak_booster: peakBooster,
        premium: state.active.premium + 10
      };
      dispatch({ type: 'SET_POLICY', payload: updated });
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { text: `Plan upgraded to ${newPlan}` }
      });
    }
  }, [state.active]);

  const unreadCount = state.notifications.filter(n => !n.read).length;

  return (
    <PolicyContext.Provider value={{
      ...state,
      unreadCount,
      purchasePolicy,
      upgradePolicy,
      simulateTrigger,
      dispatch
    }}>
      {children}
    </PolicyContext.Provider>
  );
}

export const usePolicy = () => {
  const ctx = useContext(PolicyContext);
  if (!ctx) throw new Error('usePolicy must be used inside PolicyProvider');
  return ctx;
};