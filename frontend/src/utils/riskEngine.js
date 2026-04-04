export function computeCellRisk({ base, weather, pollution, traffic, crowd }) {
  return (
    base * 0.3 +
    weather * 0.3 +
    pollution * 0.2 +
    traffic * 0.1 +
    crowd * 0.1
  );
}

export function getRiskColor(score) {
  if (score > 0.7) return '#ef4444'; // red
  if (score > 0.4) return '#f59e0b'; // orange
  return '#22c55e'; // green
}