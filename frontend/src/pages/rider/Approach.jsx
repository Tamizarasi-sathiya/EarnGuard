import { useNavigate } from 'react-router-dom';

export default function Approach() {
  const navigate = useNavigate();

  return (
    <div className="page-content" style={{ maxWidth: 900, margin: '0 auto' }}>

      <h2 style={{ marginBottom: 10 }}>🚀 How EarnGuard Works</h2>
      <p className="text-muted" style={{ marginBottom: 20 }}>
        Real‑time, AI‑powered income protection for gig workers.
      </p>

      {/* Core Architecture */}
      <div className="card mb-6">
        <h4>⚙️ System Architecture</h4>
        <ul style={{ fontSize: '0.85rem', lineHeight: 1.8 }}>
          <li>🔷 <strong>XGBoost ML Model</strong> – Trained on 10,000+ synthetic data points to predict zone‑level risk scores</li>
          <li>🔷 <strong>Flask Microservice</strong> – Serves the trained model via REST API</li>
          <li>🔷 <strong>Node.js Backend</strong> – Orchestrates risk scoring, premium calculation, and auto‑claims</li>
          <li>🔷 <strong>React Frontend</strong> – Displays dynamic premiums, risk grid, and zero‑touch claims</li>
        </ul>
      </div>

      {/* Risk Scoring */}
      <div className="card mb-6">
        <h4>📊 Hyperlocal Risk Scoring (ML Features)</h4>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: 10 }}>
          Our XGBoost model takes <strong>four input features</strong> per zone:
        </p>
        <ul style={{ fontSize: '0.85rem', lineHeight: 1.8 }}>
          <li>💧 <strong>Water Logging</strong> – historical flood‑prone areas (40% weight)</li>
          <li>🚦 <strong>Traffic Congestion</strong> – real‑time density (25% weight)</li>
          <li>👥 <strong>Crowd Density</strong> – peak hour footfall (20% weight)</li>
          <li>📜 <strong>Historical Claims</strong> – past disruption frequency (15% weight)</li>
        </ul>
        <p className="text-muted mt-2" style={{ fontSize: '0.8rem' }}>
          The model outputs a <strong>risk score (0–100)</strong> for every zone, updated dynamically.
        </p>
      </div>

      {/* Premium Formula */}
      <div className="card mb-6">
        <h4>💰 Dynamic Weekly Premium</h4>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: 10 }}>
          Premium is calculated as:
        </p>
        <div style={{
          background: 'var(--bg-secondary)',
          padding: '12px 16px',
          borderRadius: 12,
          fontFamily: 'monospace',
          fontSize: '0.85rem',
          marginBottom: 12,
        }}>
          Premium = ₹39 × (1 + RiskScore/100) × WeatherMultiplier
        </div>
        <ul style={{ fontSize: '0.85rem', lineHeight: 1.8 }}>
          <li>📈 <strong>RiskScore</strong> – from XGBoost model</li>
          <li>🌦️ <strong>WeatherMultiplier</strong> – 1.0 (normal) or 1.45 (heavy rain forecast)</li>
          <li>⚡ <strong>Peak Hour Booster</strong> – optional +₹12 for extra coverage 6‑9 PM</li>
        </ul>
        <p className="text-muted mt-2" style={{ fontSize: '0.8rem' }}>
          <strong>Example:</strong> Andheri (risk 68) → ₹66/week; Borivali (risk 22) → ₹48/week.
        </p>
      </div>

      {/* Parametric Triggers */}
      <div className="card mb-6">
        <h4>⚡ Zero‑Touch Parametric Triggers</h4>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: 10 }}>
          We monitor <strong>5 automated triggers</strong> via mock/public APIs:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 12 }}>
          {[
            { icon: '🌧️', label: 'Heavy Rain', threshold: '>70mm in 30 min' },
            { icon: '📵', label: 'Platform Outage', threshold: '>15 min downtime' },
            { icon: '🚧', label: 'Curfew', threshold: 'Zone closure announced' },
            { icon: '🚗', label: 'Traffic Surge', threshold: '>80% congestion' },
            { icon: '🌫️', label: 'Pollution Spike', threshold: 'AQI > 200' },
          ].map(t => (
            <div key={t.label} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: '1.2rem' }}>{t.icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{t.label}</div>
              <div className="text-xs text-muted">{t.threshold}</div>
            </div>
          ))}
        </div>
        <p className="text-muted mt-3" style={{ fontSize: '0.8rem' }}>
          When a trigger condition is met, the system automatically verifies and <strong>instantly pays out</strong> lost income – no claim form required.
        </p>
      </div>

      {/* Fraud Detection */}
      <div className="card mb-6">
        <h4>🛡️ Fraud Detection (Basic Layer)</h4>
        <ul style={{ fontSize: '0.85rem', lineHeight: 1.8 }}>
          <li>✅ <strong>GPS Consistency Check</strong> – speed anomalies (e.g., 50km in 3 min)</li>
          <li>✅ <strong>Duplicate Claim Prevention</strong> – same rider, same event, same time</li>
          <li>✅ <strong>Weather Data Cross‑reference</strong> – claim must match actual conditions</li>
        </ul>
        <p className="text-muted mt-2" style={{ fontSize: '0.8rem' }}>
          Flagged claims are sent to the admin dashboard for manual review.
        </p>
      </div>

      {/* Tech Stack */}
      <div className="card mb-6">
        <h4>🛠️ Tech Stack</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {['React (Vite)', 'Node.js + Express', 'Flask (Python)', 'XGBoost', 'Leaflet', 'Chart.js', 'Axios'].map(tag => (
            <span key={tag} className="badge badge-muted" style={{ padding: '4px 12px' }}>{tag}</span>
          ))}
        </div>
      </div>

      <button className="btn btn-secondary" onClick={() => navigate(-1)}>
        ← Back
      </button>

    </div>
  );
}