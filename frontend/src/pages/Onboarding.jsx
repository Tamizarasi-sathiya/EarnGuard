import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, MapPin, User, Zap, ChevronRight, ChevronLeft, Mic } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getRiskLabel } from '../utils/mockData';
import axios from 'axios';

const STEPS = ['Verify', 'Location', 'Profile', 'Your Risk'];

const AVAILABLE_ZONES = [
  'Andheri', 'Borivali', 'Velachery', 'Kurla', 'Bandra',
  'Powai', 'T Nagar', 'Thane', 'Navi Mumbai'
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedZone, setSelectedZone] = useState('Andheri');
  const [zonePremium, setZonePremium] = useState(null);
  const [zoneRisk, setZoneRisk] = useState(null);
  const [fetchingPremium, setFetchingPremium] = useState(false);
  const [profile, setProfile] = useState({ name: '', vehicle_type: 'Two-Wheeler', avg_daily_earnings: '' });
  const [riskData, setRiskData] = useState(null);
  const [listening, setListening] = useState(false);
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  // Fetch premium for the selected zone (real ML)
  const fetchPremiumForZone = async (zone) => {
    setFetchingPremium(true);
    try {
      const response = await axios.get(`http://localhost:4000/api/risk/live?zone=${zone}`);
      setZonePremium(response.data.premium);
      setZoneRisk(response.data.risk);
    } catch (err) {
      console.error("Failed to fetch premium for zone:", err);
      setZonePremium(null);
      setZoneRisk(null);
    } finally {
      setFetchingPremium(false);
    }
  };

  // When zone changes, fetch premium
  useEffect(() => {
    if (step === 1) {
      fetchPremiumForZone(selectedZone);
    }
  }, [selectedZone, step]);

  const startVoiceRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported. Please use dropdown.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    setListening(true);
    recognition.start();
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      const matched = AVAILABLE_ZONES.find(zone => spoken.toLowerCase().includes(zone.toLowerCase()));
      if (matched) {
        setSelectedZone(matched);
        alert(`✅ Zone detected: ${matched}`);
      } else {
        alert(`❌ Could not detect zone. Try: ${AVAILABLE_ZONES.join(', ')}`);
      }
      setListening(false);
    };
    recognition.onerror = () => {
      alert("Voice failed. Please use dropdown.");
      setListening(false);
    };
  };

  const next = async () => {
    if (step === 1) {
      // Move to profile step, but keep selected zone for later
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!profile.name || !profile.avg_daily_earnings) return;
      setLoading(true);
      try {
        // Use the already fetched zonePremium/zoneRisk (or fetch again to be safe)
        let premium = zonePremium;
        let risk = zoneRisk;
        if (!premium) {
          const response = await axios.get(`http://localhost:4000/api/risk/live?zone=${selectedZone}`);
          premium = response.data.premium;
          risk = response.data.risk;
        }
        setRiskData({ score: risk, weeklyPremium: premium });
        updateUser({
          ...profile,
          avg_daily_earnings: Number(profile.avg_daily_earnings),
          risk_score: risk,
          zone: selectedZone,
        });
        setStep(3);
      } catch (error) {
        console.error("Failed to fetch ML risk:", error);
        alert("Could not calculate risk. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }
    if (step === 3) {
      navigate('/rider');
      return;
    }
    setStep(s => s + 1);
  };

  const risk = riskData ? getRiskLabel(riskData.score) : null;

  return (
    <div style={{
      minHeight: '100dvh',
      background: 'var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,var(--primary),var(--primary-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🛡️</div>
          <span style={{ fontWeight: 800, fontSize: '1.2rem' }}>EarnGuard</span>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center justify-center mb-8" style={{ gap: 0 }}>
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div className={`step-dot ${i < step ? 'done' : i === step ? 'active' : 'inactive'}`}>
                  {i < step ? <CheckCircle size={14} /> : i + 1}
                </div>
                <span style={{ fontSize: '0.625rem', color: i === step ? 'var(--primary-light)' : 'var(--text-muted)', fontWeight: 500 }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ width: 40, height: 1, background: i < step ? 'var(--primary)' : 'var(--border)', margin: '0 4px', marginBottom: 18 }} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="card animate-fade-up" style={{ padding: 32 }}>

          {/* Step 0: OTP Done */}
          {step === 0 && (
            <div className="text-center">
              <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
              <h3 className="mb-2">Phone Verified!</h3>
              <p className="text-muted mb-6" style={{ fontSize: '0.875rem' }}>Your number has been verified. Let's set up your profile to get a personalised risk score.</p>
              <button className="btn btn-primary w-full btn-lg" onClick={next}>
                Continue <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Step 1: Location – Zone selector with live premium preview */}
          {step === 1 && (
            <div>
              <div style={{ fontSize: 48, marginBottom: 16, textAlign: 'center' }}>📍</div>
              <h3 className="mb-2 text-center">Where do you deliver?</h3>
              <p className="text-muted mb-4" style={{ fontSize: '0.875rem', textAlign: 'center' }}>
                Your premium is calculated in real time based on hyperlocal risk.
              </p>

              <div className="flex flex-col gap-4">
                <button
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px' }}
                  onClick={startVoiceRecognition}
                  disabled={listening}
                >
                  <Mic size={18} />
                  {listening ? 'Listening...' : '🎤 Speak Zone Name'}
                </button>

                <div className="text-center text-muted text-sm">— or —</div>

                <select
                  className="input-field"
                  value={selectedZone}
                  onChange={e => setSelectedZone(e.target.value)}
                  style={{ width: '100%', padding: '12px' }}
                >
                  {AVAILABLE_ZONES.map(zone => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>

                {/* Live premium preview */}
                <div className="mt-4 p-3 text-center" style={{ background: 'var(--bg-secondary)', borderRadius: 12 }}>
                  <div className="text-xs text-muted">Your estimated weekly premium</div>
                  {fetchingPremium ? (
                    <div className="flex justify-center mt-1"><span className="spinner" style={{ width: 16, height: 16 }} /></div>
                  ) : zonePremium ? (
                    <div className="mt-1">
                      <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-light)' }}>₹{zonePremium}</span>
                      <span style={{ fontSize: '0.8rem' }}> / week</span>
                      {zoneRisk && <div className="text-xs text-muted mt-1">Risk score: {zoneRisk}%</div>}
                    </div>
                  ) : (
                    <div className="text-xs text-danger mt-1">Unable to load premium</div>
                  )}
                </div>
              </div>

              <button className="btn btn-primary w-full btn-lg mt-6" onClick={next} disabled={!zonePremium}>
                Continue with {selectedZone} <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Step 2: Profile (unchanged) */}
          {step === 2 && (
            <div>
              <h3 className="mb-2">Tell us about yourself</h3>
              <p className="text-muted mb-6" style={{ fontSize: '0.875rem' }}>This helps us calculate your exact income protection.</p>

              <div className="flex flex-col gap-4">
                <div className="input-group">
                  <label className="input-label">Full Name</label>
                  <input
                    className="input-field"
                    placeholder="e.g. Ravi Kumar"
                    value={profile.name}
                    onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Vehicle Type</label>
                  <select
                    className="input-field"
                    value={profile.vehicle_type}
                    onChange={e => setProfile(p => ({ ...p, vehicle_type: e.target.value }))}
                    style={{ background: 'var(--bg-secondary)' }}
                  >
                    <option value="Two-Wheeler">Two-Wheeler</option>
                    <option value="Bicycle">Bicycle</option>
                    <option value="Three-Wheeler">Three-Wheeler</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Average Daily Earnings (₹)</label>
                  <input
                    className="input-field"
                    placeholder="e.g. 820"
                    type="number"
                    value={profile.avg_daily_earnings}
                    onChange={e => setProfile(p => ({ ...p, avg_daily_earnings: e.target.value }))}
                  />
                </div>
              </div>

              <button
                className="btn btn-primary w-full btn-lg mt-6"
                onClick={next}
                disabled={loading || !profile.name || !profile.avg_daily_earnings}
              >
                {loading ? (
                  <><span className="spinner" /> Calculating Risk Score…</>
                ) : (
                  <>Get My Risk Score <Zap size={18} /></>
                )}
              </button>
            </div>
          )}

          {/* Step 3: Risk Score (unchanged) */}
          {step === 3 && riskData && (
            <div className="text-center">
              <p className="text-muted mb-3" style={{ fontSize: '0.875rem' }}>Your AI-powered risk profile</p>
              <h3 className="mb-4">Risk Assessment Complete</h3>

              <div style={{
                width: 120, height: 120, borderRadius: '50%', margin: '0 auto 20px',
                background: `conic-gradient(var(--primary) ${riskData.score * 3.6}deg, var(--bg-secondary) 0deg)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <div style={{
                  width: 90, height: 90, borderRadius: '50%',
                  background: 'var(--bg-card)', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-light)' }}>{riskData.score}</span>
                  <span style={{ fontSize: '0.625rem', color: 'var(--text-muted)' }}>/ 100</span>
                </div>
              </div>

              <div className={`badge ${risk.cls} mb-4`} style={{ fontSize: '0.875rem', padding: '6px 16px' }}>
                {risk.label} Risk Zone
              </div>

              <p className="text-muted mb-6" style={{ fontSize: '0.875rem', lineHeight: 1.7 }}>
                Based on your zone (<strong>{selectedZone}</strong>), real-time risk factors, and our XGBoost ML model — your weekly premium is:
              </p>

              <div className="premium-card" style={{ borderRadius: 16, padding: 24, marginBottom: 24 }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 900 }}>₹{riskData.weeklyPremium}</div>
                <div style={{ opacity: 0.8, fontSize: '0.875rem' }}>/ week · Fully automated cover</div>
              </div>

              <button className="btn btn-accent w-full btn-lg" onClick={next}>
                Activate My Cover 🚀
              </button>
            </div>
          )}
        </div>

        {/* Back button */}
        {step > 0 && step < 3 && (
          <button
            className="btn btn-ghost btn-sm mt-4"
            onClick={() => setStep(s => s - 1)}
            style={{ display: 'flex', alignItems: 'center', gap: 4, margin: '16px auto 0' }}
          >
            <ChevronLeft size={16} /> Back
          </button>
        )}
      </div>
    </div>
  );
}