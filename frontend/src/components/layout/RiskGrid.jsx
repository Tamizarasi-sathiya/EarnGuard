import RiskGrid from '../components/RiskGrid';

export default function RiderHome() {
  // Dummy active policy data – replace with your real state/context
  const active = {
    premium: 1200, // ₹
  };

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: '0 auto' }}>
      {/* Greeting */}
      <div className="greeting" style={{ marginBottom: 24 }}>
        <h2>Welcome back, Rider 👋</h2>
      </div>

      {/* ✅ 1. AI Alert (top) */}
      <div
        className="card mb-6"
        style={{
          background: 'rgba(239,68,68,.1)',
          border: '1px solid rgba(239,68,68,.3)',
          borderRadius: 12,
          padding: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ fontWeight: 600 }}>⚠️ AI Alert</div>
        <div className="text-xs text-muted mt-1" style={{ fontSize: 12 }}>
          Heavy rain expected in 1 hour — potential payout ₹240
        </div>
      </div>

      {/* Risk Grid Section */}
      <div className="card" style={{ background: '#0f0f1a', borderRadius: 16, padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="text-xs text-muted" style={{ fontSize: 12 }}>
            ✅ AI Risk Engine v2 • Live Prediction
          </span>
          <span className="text-xs text-muted" style={{ fontSize: 12 }}>
            Last updated: just now
          </span>
        </div>

        <RiskGrid />

        {/* ✅ 3. Risk trend */}
        <div className="text-xs text-muted mt-2" style={{ fontSize: 12, marginTop: 12 }}>
          📈 Risk rising +12% today
        </div>
      </div>

      {/* Premium Card with surge */}
      <div
        className="card mt-4"
        style={{
          marginTop: 24,
          padding: 16,
          background: '#1a1a2e',
          borderRadius: 16,
        }}
      >
        <div style={{ fontWeight: 600 }}>Current Premium</div>
        <div>
          ₹{active.premium}
          <div className="text-xs text-muted" style={{ fontSize: 12 }}>
            ⚡ Surge: ₹{Math.round(active.premium * 1.2)}
          </div>
        </div>
      </div>
    </div>
  );
}