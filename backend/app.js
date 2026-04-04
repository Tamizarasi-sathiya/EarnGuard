import express from 'express';
import cors from 'cors';

import riskRoutes from './routes/risk.js';
import triggerRoutes from './routes/triggers.js';
import claimRoutes from './routes/claims.js';
import authRoutes from './routes/auth.js';

// ✅ ADD DEBUG HERE (before app creation is also fine)
console.log("auth:", typeof authRoutes);
console.log("claim:", typeof claimRoutes);
console.log("trigger:", typeof triggerRoutes);
console.log("risk:", typeof riskRoutes);

// only add these if you imported them
// console.log("policy:", typeof policyRoutes);
// console.log("admin:", typeof adminRoutes);
// console.log("user:", typeof userRoutes);

const app = express();

app.use(cors());
app.use(express.json());

console.log("🚀 App starting...");

// logger
app.use((req, res, next) => {
  console.log(`👉 ${req.method} ${req.url}`);
  next();
});

// routes
app.use('/api/risk', riskRoutes);
app.use('/api/trigger', triggerRoutes);
app.use('/api/claim', claimRoutes);
app.use('/api/auth', authRoutes);

// root
app.get('/', (req, res) => {
  res.send('GigSecure Backend Running 🚀');
});

export default app;