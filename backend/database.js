// backend/database.js
console.log("✅ database.js loaded – claimsDB initialized");

export const claimsDB = [
  {
    id: 1,
    type: "heavy_rain",
    payout: 246,
    status: "paid",
    date: new Date("2026-03-19T10:00:00Z").toISOString(),
    location: "Andheri West"
  },
  {
    id: 2,
    type: "platform_outage",
    payout: 123,
    status: "paid",
    date: new Date("2026-03-16T14:30:00Z").toISOString(),
    location: "Bandra"
  }
];