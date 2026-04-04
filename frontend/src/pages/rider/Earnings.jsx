// frontend/src/pages/rider/Earnings.jsx
import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useI18n } from '../../contexts/I18nContext';
import { getClaims } from '../../utils/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#94A3B8', font: { size: 12 } } } },
  scales: {
    x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,.05)' } },
    y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,.05)' } },
  },
};

export default function Earnings() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [weeklyPayouts, setWeeklyPayouts] = useState([]);
  const [totalProtected, setTotalProtected] = useState(0);
  const [weeks, setWeeks] = useState([]);

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const data = await getClaims();
        const claimsArray = Array.isArray(data) ? data : [];
        
        // Process last 6 weeks of payouts
        const weeksList = [];
        const payoutsByWeek = [];
        const now = new Date();
        
        for (let i = 5; i >= 0; i--) {
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - (now.getDay() + 1 + 7*i)); // Monday
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          const weekLabel = `Week ${6-i}`;
          weeksList.push(weekLabel);
          
          let weekPayout = 0;
          claimsArray.forEach(claim => {
            const claimDate = new Date(claim.date || claim.trigger_time);
            if (claimDate >= weekStart && claimDate <= weekEnd && 
                (claim.status === 'paid' || claim.payout_status === 'paid')) {
              weekPayout += (claim.payout || claim.lost_income_amount || 0);
            }
          });
          payoutsByWeek.push(weekPayout);
        }
        
        const total = payoutsByWeek.reduce((s, v) => s + v, 0);
        
        setWeeks(weeksList);
        setWeeklyPayouts(payoutsByWeek);
        setTotalProtected(total);
      } catch (err) {
        console.error("Failed to fetch claims:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchClaims();
  }, []);

  if (loading) {
    return <div className="page-content">Loading earnings data...</div>;
  }

  const chartData = {
    labels: weeks,
    datasets: [
      {
        label: '₹ Payouts Received',
        data: weeklyPayouts,
        backgroundColor: 'rgba(16, 185, 129, 0.7)',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="page-content">
      <h2 className="mb-2">{t('earnings_protected') || 'Earnings Protected'}</h2>
      <p className="text-muted mb-6" style={{ fontSize: '0.875rem' }}>
        Your automated payouts over the last 6 weeks.
      </p>

      {/* Total Protected Card */}
      <div className="grid grid-3 mb-6" style={{ gap: 12 }}>
        <div className="stat-card text-center" style={{ gridColumn: 'span 3' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
          <div className="stat-value" style={{ color: 'var(--success-light)', fontSize: '2rem' }}>
            ₹{totalProtected.toLocaleString('en-IN')}
          </div>
          <div className="stat-label">Total Income Protected (Auto Payouts)</div>
        </div>
      </div>

      {/* Payouts Chart */}
      <div className="card mb-6">
        <h4 className="mb-4">Weekly Payouts Received</h4>
        <div style={{ height: 280 }}>
          <Bar data={chartData} options={{
            ...chartDefaults,
            plugins: {
              ...chartDefaults.plugins,
              tooltip: {
                callbacks: {
                  label: ctx => `₹${ctx.raw}`,
                }
              }
            }
          }} />
        </div>
      </div>

      {/* Risk Insight Card */}
      <div className="card" style={{ background: 'rgba(16,185,129,.06)', borderColor: 'rgba(16,185,129,.2)' }}>
        <h4 className="mb-3">💡 {t('risk_insights') || 'Real Impact'}</h4>
        <div className="flex flex-col gap-3">
          <div className="flex gap-3 items-start">
            <span style={{ fontSize: 18 }}>⚡</span>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              You've received <strong>₹{totalProtected}</strong> in automatic payouts – zero claim forms, zero waiting.
            </p>
          </div>
          <div className="flex gap-3 items-start">
            <span style={{ fontSize: 18 }}>🤖</span>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Every payout was triggered by real‑time conditions (rain, outage, curfew, traffic, pollution) and paid instantly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}