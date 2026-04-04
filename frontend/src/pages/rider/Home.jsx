import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Zap, Clock, ChevronRight, TrendingUp, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePolicy } from '../../contexts/PolicyContext';
import { useI18n } from '../../contexts/I18nContext';
import { getRiskLabel, TRIGGER_ICONS } from '../../utils/mockData';
import { getRiskData, autoClaim, getClaims } from '../../utils/api';
import MapView from "../../components/MapView";

const pulseAnimation = `
@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.08); }
  100% { transform: scale(1); }
}
`;

function getRiskColorFromScore(score) {
  if (score >= 70) return '#EF4444';
  if (score >= 40) return '#F59E0B';
  return '#10B981';
}

function getRiskLevelFromScore(score) {
  if (score >= 70) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

function RiskGrid({ zones, onSelectCell, userZone }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 8 }}>
      {zones.map(zone => {
        const riskScore = zone.riskScore;
        const riskLevel = getRiskLevelFromScore(riskScore);
        const isUserZone = userZone && zone.name === userZone;
        return (
          <div
            key={zone.name}
            onClick={() => onSelectCell(zone)}
            style={{
              background: getRiskColorFromScore(riskScore),
              borderRadius: 8,
              padding: '8px 4px',
              textAlign: 'center',
              fontSize: '0.7rem',
              fontWeight: 600,
              color: 'white',
              textShadow: '0 0 2px black',
              border: isUserZone ? '2px solid white' : 'none',
              transform: isUserZone ? 'scale(1.05)' : 'scale(1)',
              transition: 'transform 0.2s ease',
              cursor: 'pointer',
              animation: riskLevel === 'high' ? 'pulse 1.5s infinite' : 'none',
            }}
          >
            {isUserZone && '📍 YOU\n'}
            {zone.name}<br />
            {Math.round(riskScore)}%
          </div>
        );
      })}
    </div>
  );
}

export default function RiderHome() {
  const { user } = useAuth();
  const { active, triggerInProgress } = usePolicy();
  const { t } = useI18n();
  const navigate = useNavigate();

  const [allZones, setAllZones] = useState([]);
  const [selectedZoneData, setSelectedZoneData] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const prevClaimsCountRef = useRef(0);
  const toastTimeoutRef = useRef(null);

  const showToast = (message, duration = 3000) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast(message);
    toastTimeoutRef.current = setTimeout(() => setToast(null), duration);
  };

  const transformClaim = (raw) => ({
    id: raw.id,
    trigger_type: raw.type,
    trigger_time: raw.date,
    lost_income_amount: raw.payout,
    payout_status: raw.status === 'paid' ? 'paid' : 'pending',
    fraud_flag: raw.fraud_flag || false,
    reason: `${raw.type?.replace(/_/g, ' ')} in ${raw.location}`,
    zone: raw.location,
    tx_id: `TX${raw.id}`,
    trigger_duration: '2 hrs',
  });

  // Fetch all zones once
  useEffect(() => {
    const fetchAllZones = async () => {
      try {
        const data = await getRiskData('Andheri');
        if (data.allZones && Array.isArray(data.allZones)) {
          setAllZones(data.allZones);
        } else {
          console.error("API response missing allZones", data);
        }
      } catch (err) {
        console.error("Failed to fetch zone list:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllZones();
  }, []);

  const fetchClaims = async () => {
    try {
      const data = await getClaims();
      const claimsArray = Array.isArray(data) ? data : [];
      const transformed = claimsArray.map(transformClaim);
      
      // Detect new claim (by count increase)
      if (transformed.length > prevClaimsCountRef.current && prevClaimsCountRef.current !== 0) {
        const newClaim = transformed[0];
        const triggerName = newClaim.trigger_type?.replace(/_/g, ' ') || 'Claim';
        const amount = newClaim.lost_income_amount || 0;
        showToast(`⚡ Auto Claim: ₹${amount} (${triggerName} in ${newClaim.zone})`);
      }
      
      prevClaimsCountRef.current = transformed.length;
      setClaims(transformed);
    } catch (err) {
      console.error("Error fetching claims:", err);
    }
  };

  // Poll for new claims every 5 seconds (to catch auto-trigger claims)
  useEffect(() => {
    fetchClaims(); // initial fetch
    const interval = setInterval(fetchClaims, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleZoneClick = async (zone) => {
    try {
      const data = await getRiskData(zone.name);
      setSelectedZoneData(data);
    } catch (err) {
      console.error("Failed to fetch zone data:", err);
    }
  };

  // Manual trigger – creates claim and refreshes list immediately
  const handleRealTrigger = async (triggerType) => {
    showToast(`💸 Processing ${triggerType.replace(/_/g, ' ')}...`, 2000);
    try {
      const activeZone = selectedZoneData?.zone || user?.zone || 'Andheri';
      console.log("🔘 Manual trigger:", triggerType, "Zone:", activeZone);
      
      const claim = await autoClaim(triggerType, activeZone);
      console.log("✅ Claim created:", claim);
      
      showToast(`✅ ₹${claim.payout} credited for ${activeZone}!`, 3000);
      
      // Immediately fetch claims to update list (no need to wait for next poll)
      await fetchClaims();
    } catch (err) {
      console.error("Trigger simulation failed:", err);
      showToast(`❌ Trigger failed. Check backend.`, 3000);
    }
  };

  const displayRisk = selectedZoneData || (active ? { premium: active.premium, risk: active.risk_score } : null);
  const riskScore = displayRisk?.risk ?? user?.risk_score ?? 50;
  const risk = getRiskLabel(riskScore);
  const daysLeft = active
    ? Math.max(0, Math.round((new Date(active.end_date) - new Date()) / 86400000))
    : 0;
  const recentClaims = claims.slice(0, 3);
  const totalProtected = claims.filter(c => c.payout_status === 'paid').reduce((s, c) => s + c.lost_income_amount, 0);
  const selectedZoneFactors = selectedZoneData?.zoneFactors;
  const displayZone = selectedZoneData?.zone || user?.zone || 'a zone';

  return (
    <div className="page-content">
      <style>{pulseAnimation}</style>

      {toast && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '20px',
          zIndex: 1000,
          background: '#1c1c1e',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '40px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          fontFamily: 'inherit',
          fontSize: '0.875rem',
          fontWeight: 500,
          backdropFilter: 'blur(10px)',
          borderLeft: '4px solid #007aff',
        }}>
          {toast}
        </div>
      )}

      <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2>Hey, {user?.name?.split(' ')[0] || 'Rider'} 👋</h2>
          <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: 4 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className={`badge ${risk.cls}`} style={{ fontSize: '0.8rem', padding: '6px 14px' }}>
          {risk.label} Risk Zone
        </div>
      </div>

      <div className="card mb-6" style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)' }}>
        <div style={{ fontWeight: 600 }}>⚠️ AI Alert</div>
        <div className="text-xs text-muted mt-1">
          Heavy rain expected in 1 hour — potential payout ₹240
        </div>
      </div>

      <div className="card mb-6">
        <div className="flex justify-between mb-3">
          <h4>🌐 Live Hyperlocal Risk</h4>
          <span className="text-xs text-muted">AI Risk Engine v2 • Live Prediction</span>
        </div>
        {allZones.length > 0 ? (
          <RiskGrid 
            zones={allZones.map(z => ({ name: z.name, riskScore: z.riskScore }))} 
            onSelectCell={handleZoneClick} 
            userZone={user?.zone}
          />
        ) : (
          <div className="text-center p-4">Loading risk zones...</div>
        )}
        
        {selectedZoneData && (
          <div className="card mt-3" style={{ marginTop: 12, padding: 12 }}>
            <h4>{selectedZoneData.zone} Risk Breakdown</h4>
            {selectedZoneData.zoneFactors ? (
              <div className="text-xs text-muted mt-2">
                💧 Water Logging: {(selectedZoneData.zoneFactors.waterLogging * 100).toFixed(0)}%<br />
                🚦 Traffic: {(selectedZoneData.zoneFactors.traffic * 100).toFixed(0)}%<br />
                👥 Crowd: {(selectedZoneData.zoneFactors.crowd * 100).toFixed(0)}%<br />
                📜 Historical Claims: {selectedZoneData.zoneFactors.historicalClaims} events
                <hr className="my-1" />
                <strong>🧠 XGBoost Risk Score:</strong> {selectedZoneData.risk}%
              </div>
            ) : (
              <div className="text-xs text-muted mt-2">Loading factors...</div>
            )}
          </div>
        )}
        
        <div className="text-xs text-muted mt-2">
          AI Risk = WaterLogging×40 + Traffic×25 + Crowd×20 + HistoricalClaims×3 (XGBoost enhanced)
        </div>
        <div className="text-xs text-muted mt-1">📈 Risk rising +12% today</div>
        {selectedZoneData && (
          <div className="text-xs text-muted mt-1">
            🌡️ Weather multiplier: {selectedZoneData.weatherMultiplier}x | Premium impact: {Math.round((selectedZoneData.weatherMultiplier - 1) * 100)}%
          </div>
        )}
      </div>

      <div className="card mb-6">
        <h4>Live Risk Map</h4>
        <MapView zones={allZones.map(z => ({ name: z.name, riskScore: z.riskScore }))} />
      </div>

      {active ? (
        <div className="premium-card mb-6 pointer" onClick={() => navigate('/rider/policy')}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <div style={{ opacity: 0.75, fontSize: '0.75rem', marginBottom: 4 }}>{t('active_policy')}</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{active.id}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ opacity: 0.75, fontSize: '0.75rem', marginBottom: 4 }}>Weekly Premium</div>
              <div style={{ fontWeight: 800, fontSize: '1.5rem' }}>
                {selectedZoneData?.premium ? `₹${selectedZoneData.premium}` : '—'}
              </div>
              <div className="text-xs text-muted">
                ⚡ Surge: {selectedZoneData?.premium ? `₹${Math.round(selectedZoneData.premium * 1.2)}` : '—'}
              </div>
            </div>
          </div>
          <div className="progress-bar-track" style={{ background: 'rgba(255,255,255,.2)', marginBottom: 8 }}>
            <div className="progress-bar-fill" style={{ width: `${(daysLeft / 7) * 100}%`, background: 'rgba(255,255,255,.9)' }} />
          </div>
          <div className="flex justify-between" style={{ opacity: 0.85, fontSize: '0.8rem' }}>
            <span>{daysLeft} days remaining</span>
            <span style={{ fontWeight: 600 }}>Renew →</span>
          </div>
        </div>
      ) : (
        <div className="card mb-6" style={{ border: '2px dashed var(--border-active)', textAlign: 'center', padding: 32 }}>
          <Shield size={40} style={{ color: 'var(--primary)', margin: '0 auto 12px' }} />
          <h4 className="mb-2">No Active Coverage</h4>
          <p className="text-muted mb-4" style={{ fontSize: '0.875rem' }}>
            Get protected from {selectedZoneData?.premium ? `₹${selectedZoneData.premium}` : '₹49'}/week
          </p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/rider/policy', { state: { selectedZone: selectedZoneData?.zone || user?.zone } })}
          >
            Activate Weekly Cover
          </button>
        </div>
      )}

      <div className="grid grid-3 mb-6" style={{ gap: 12 }}>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-1" style={{ color: 'var(--success-light)' }}>
            <TrendingUp size={16} />
            <span className="text-xs font-semibold">Protected</span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>₹{totalProtected.toLocaleString('en-IN')}</div>
          <div className="stat-label">Lifetime payouts</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-1" style={{ color: 'var(--primary-light)' }}>
            <Zap size={16} />
            <span className="text-xs font-semibold">Claims</span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{claims.filter(c => c.payout_status === 'paid').length}</div>
          <div className="stat-label">Auto-processed</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-1" style={{ color: 'var(--accent-light)' }}>
            <Clock size={16} />
            <span className="text-xs font-semibold">Avg Time</span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>2m</div>
          <div className="stat-label">Claim processing</div>
        </div>
      </div>

      <div className="card mb-6">
        <div className="flex justify-between items-center mb-3">
          <h4>🔔 Simulate a Trigger</h4>
          <span className="badge badge-muted text-xs">Live Backend</span>
        </div>
        <p className="text-muted mb-4" style={{ fontSize: '0.8rem' }}>
          Trigger an event to see automated claim processing in action.
        </p>
        <div className="flex flex-col gap-2">
          {[
            { type: 'heavy_rain', label: '🌧️ Heavy Rain Event', amount: '₹246' },
            { type: 'platform_outage', label: '📵 Platform Outage', amount: '₹123' },
            { type: 'curfew', label: '🚧 Zone Curfew', amount: '₹328' },
            { type: 'traffic_surge', label: '🚗 Traffic Surge', amount: '₹180' },
            { type: 'pollution_spike', label: '🌫 Pollution Spike', amount: '₹200' },
          ].map(({ type, label, amount }) => (
            <button
              key={type}
              className="btn btn-secondary"
              style={{ justifyContent: 'space-between', fontSize: '0.875rem' }}
              onClick={() => handleRealTrigger(type)}
              disabled={!!triggerInProgress}
            >
              <span>{label}</span>
              <span style={{ color: 'var(--success-light)', fontWeight: 700 }}>Auto-payout {amount}</span>
            </button>
          ))}
          {triggerInProgress && (
            <div className="flex items-center gap-2 mt-2" style={{ color: 'var(--accent)', fontSize: '0.875rem' }}>
              <span className="spinner" style={{ width: 16, height: 16 }} />
              <span>Processing {triggerInProgress.reason}… Payout incoming!</span>
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <h4>Recent Claims</h4>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/rider/claims')} style={{ fontSize: '0.8rem' }}>
            View all <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {recentClaims.map(claim => (
            <div key={claim.id} className="claim-item">
              <div className="claim-icon" style={{ background: claim.fraud_flag ? 'var(--danger-bg)' : 'var(--success-bg)' }}>
                <span style={{ fontSize: 20 }}>{TRIGGER_ICONS[claim.trigger_type]}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{claim.reason}</div>
                <div className="text-xs text-muted">{new Date(claim.trigger_time).toLocaleDateString('en-IN')} · {claim.zone}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: claim.fraud_flag ? 'var(--danger-light)' : 'var(--success-light)' }}>
                  {claim.fraud_flag ? '⚠️ Flagged' : `+₹${claim.lost_income_amount}`}
                </div>
                <div className={`badge ${claim.payout_status === 'paid' ? 'badge-success' : claim.payout_status === 'suspicious' ? 'badge-warning' : 'badge-muted'} text-xs`}>
                  {claim.payout_status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-6" style={{ background: 'rgba(108,71,255,.06)', border: '1px solid rgba(108,71,255,.2)' }}>
        <div className="flex gap-3">
          <AlertCircle size={20} style={{ color: 'var(--primary-light)', flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 4 }}>Risk Insight</div>
            <p className="text-muted" style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>
              Your zone ({displayZone}) has{' '}
              <strong style={{ color: 'var(--accent-light)' }}>
                {selectedZoneFactors?.historicalClaims || 2} trigger events
              </strong>{' '}
              historically. Premium adjusts automatically based on these hyperlocal risk factors.
            </p>
          </div>
        </div>
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <button className="btn btn-ghost" onClick={() => navigate('/rider/approach')} style={{ fontSize: '0.9rem' }}>
            🚀 Learn How AI Works →
          </button>
        </div>
      </div>
    </div>
  );
}