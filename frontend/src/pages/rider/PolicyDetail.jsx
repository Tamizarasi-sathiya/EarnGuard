import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePolicy } from '../../contexts/PolicyContext';
import { useI18n } from '../../contexts/I18nContext';
import { getRiskData } from '../../utils/api';

const AVAILABLE_ZONES = [
  'Andheri', 'Borivali', 'Velachery', 'Kurla', 'Bandra',
  'Powai', 'T Nagar', 'Thane', 'Navi Mumbai'
];

function PaymentSheet({ premium, onPay, onClose }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const pay = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setSuccess(true); setTimeout(onPay, 1500); }, 2000);
  };

  if (success) return (
    <div className="modal-overlay">
      <div className="modal-box text-center">
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        <h3 className="mb-2">Payment Successful!</h3>
        <p className="text-muted mb-4">Your coverage is now active. You're protected!</p>
        <div style={{ background: 'var(--success-bg)', border: '1px solid rgba(16,185,129,.3)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--success-light)', fontWeight: 600 }}>Policy ID: POL-2026-{Math.floor(Math.random()*9000+1000)}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <h3 className="mb-4">Complete Payment</h3>
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
          <div className="flex items-center gap-2 mb-3">
            <div style={{ width: 24, height: 24, background: '#072654', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: 'white' }}>R</div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Razorpay Test Mode</span>
          </div>
          <div className="input-group mb-3">
            <label className="input-label">Card Number</label>
            <input className="input-field" placeholder="4111 1111 1111 1111" defaultValue="4111 1111 1111 1111" />
          </div>
          <div className="flex gap-3">
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Expiry</label>
              <input className="input-field" placeholder="12/27" defaultValue="12/27" />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">CVV</label>
              <input className="input-field" placeholder="•••" defaultValue="123" />
            </div>
          </div>
        </div>
        <div className="flex justify-between mb-4" style={{ padding: '12px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontWeight: 600 }}>Weekly Premium</span>
          <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary-light)' }}>₹{premium}</span>
        </div>
        <button className="btn btn-primary w-full btn-lg" onClick={pay} disabled={loading}>
          {loading ? <><span className="spinner" /> Processing…</> : `Pay ₹{premium} Securely`}
        </button>
        <p className="text-center text-xs text-muted mt-3">🔒 256-bit SSL encrypted · Test mode</p>
      </div>
    </div>
  );
}

export default function PolicyDetail() {
  const { user } = useAuth();
  const { active, purchasePolicy } = usePolicy();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Read selected zone from navigation state (passed from RiderHome)
  const passedZone = location.state?.selectedZone;
  const [selectedZone, setSelectedZone] = useState(passedZone || user?.zone || 'Andheri');

  const [peakBooster, setPeakBooster] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [liveRisk, setLiveRisk] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch fresh premium whenever selectedZone changes
  useEffect(() => {
    const fetchPremium = async () => {
      setLoading(true);
      try {
        const data = await getRiskData(selectedZone);
        setLiveRisk(data);
      } catch (err) {
        console.error("Failed to fetch risk data:", err);
        setLiveRisk(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPremium();
  }, [selectedZone]);

  // Use ONLY liveRisk data – never fall back to active.premium
  const realPremium = liveRisk?.premium;
  const riskScore = liveRisk?.risk;
  const weatherMultiplier = liveRisk?.weatherMultiplier || 1;

  const finalPremium = peakBooster && realPremium ? realPremium + 12 : realPremium;
  const baseRate = 39;
  const riskLoading = realPremium ? Math.round(baseRate * riskScore / 100) : 0;
  const weatherLoading = realPremium ? Math.round(realPremium - baseRate - riskLoading) : 0;

  const handlePaid = () => {
    if (!realPremium) return;
    purchasePolicy({
      ...active,
      premium: finalPremium,
      peak_booster: peakBooster,
      zone_risk_score: riskScore,
      zone: selectedZone,
    });
    setShowPayment(false);
    navigate('/rider');
  };

  const daysLeft = active
    ? Math.max(0, Math.round((new Date(active.end_date) - new Date()) / 86400000))
    : 0;
  const daysTotal = 7;

  if (loading) return <div className="page-content">Loading premium details...</div>;
  if (!realPremium) return <div className="page-content text-danger">Failed to load premium. Please try again.</div>;

  return (
    <div>
      <div className="page-content" style={{ maxWidth: 700 }}>
        <h2 className="mb-6">{t('active_policy')}</h2>

        {/* Zone dropdown – live dynamic pricing demo */}
        <div className="card mb-4">
          <label className="input-label" style={{ fontSize: '0.75rem', marginBottom: 4 }}>Select delivery zone</label>
          <select
            className="input-field"
            value={selectedZone}
            onChange={e => setSelectedZone(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: 8 }}
          >
            {AVAILABLE_ZONES.map(zone => (
              <option key={zone} value={zone}>{zone}</option>
            ))}
          </select>
          <p className="text-xs text-muted mt-2">Premium updates instantly – AI risk model (XGBoost) + weather forecast.</p>
        </div>

        {active && (
          <div className="premium-card mb-6">
            <div className="flex justify-between items-center mb-3">
              <div><div style={{ opacity: 0.7, fontSize: '0.8rem' }}>Policy ID</div><div style={{ fontWeight: 700 }}>{active.id}</div></div>
              <div className="badge badge-success">Active</div>
            </div>
            <div className="divider" style={{ background: 'rgba(255,255,255,.15)' }} />
            <div className="mb-3">
              <div style={{ opacity: 0.7, fontSize: '0.75rem' }}>{t('days_left')}</div>
              <div className="progress-bar-track" style={{ background: 'rgba(255,255,255,.15)' }}>
                <div className="progress-bar-fill" style={{ width: `${(daysLeft / daysTotal) * 100}%`, background: 'rgba(255,255,255,.8)' }} />
              </div>
              <div style={{ marginTop: 6, opacity: 0.9, fontSize: '0.875rem' }}>{daysLeft} of {daysTotal} days remaining</div>
            </div>
            <div className="flex justify-between" style={{ opacity: 0.85, fontSize: '0.8rem' }}>
              <span>Covers: {active.start_date?.split('T')[0]} → {active.end_date?.split('T')[0]}</span>
              <span>Max: ₹{active.coverage_limit || 600}/day</span>
            </div>
          </div>
        )}

        <div className="card mb-4">
          <div className="flex justify-between items-center mb-4">
            <h3>This Week's Premium</h3>
            <div><span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary-light)' }}>₹{finalPremium}</span></div>
          </div>
          <div className="text-xs text-muted mb-3">
            Based on XGBoost risk score: {riskScore}% (zone: {selectedZone})<br/>
            Weather multiplier: {weatherMultiplier}x
          </div>
          <div className="flex justify-between mb-2" style={{ fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Base Rate (₹39)</span>
            <span>₹{baseRate}</span>
          </div>
          <div className="flex justify-between mb-2" style={{ fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Risk Loading ({riskScore}%)</span>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>+₹{riskLoading}</span>
          </div>
          <div className="flex justify-between mb-2" style={{ fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>🌧️ Weather & Zone Risk (ML)</span>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>+₹{weatherLoading}</span>
          </div>
          {peakBooster && (
            <div className="flex justify-between mb-2" style={{ fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>⚡ Peak Hour Booster (6–9 PM)</span>
              <span style={{ color: 'var(--success-light)', fontWeight: 600 }}>+₹12</span>
            </div>
          )}
          <div className="divider" />
          <div className="toggle-wrapper" style={{ marginTop: 12 }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 2 }}>⚡ Peak Hour Booster</div>
              <div className="text-xs text-muted">Extra cover 6–9 PM (high earnings window) · +₹12/week</div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={peakBooster} onChange={e => setPeakBooster(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>

        <div className="card mb-6">
          <h4 className="mb-3">✅ What's Covered</h4>
          {[
            { icon: '🌧️', title: 'Heavy Rain', desc: 'Rainfall > 25mm/h for 30+ min in your zone' },
            { icon: '📵', title: 'Platform Outage', desc: 'Swiggy / Blinkit down for > 15 min' },
            { icon: '🚧', title: 'Zone Curfew', desc: 'Geo-fenced area marked closed by authorities' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="flex gap-3 mb-3">
              <div style={{ fontSize: 20, flexShrink: 0 }}>{icon}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{title}</div>
                <div className="text-xs text-muted">{desc}</div>
              </div>
            </div>
          ))}
        </div>

        <button className="btn btn-accent w-full btn-lg" onClick={() => setShowPayment(true)}>
          {active ? `Renew – ₹${finalPremium}/week` : `Activate Cover – ₹${finalPremium}/week`}
        </button>
      </div>

      {showPayment && <PaymentSheet premium={finalPremium} onPay={handlePaid} onClose={() => setShowPayment(false)} />}
    </div>
  );
}