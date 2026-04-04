export function computeRisk({ temperature, traffic, pollution, crowd }) {
  return (
    temperature * 0.2 +
    traffic * 30 +
    pollution * 20 +
    crowd * 10
  );
}

export function calculatePremium(risk) {
  return Math.round(49 + risk / 10);
}