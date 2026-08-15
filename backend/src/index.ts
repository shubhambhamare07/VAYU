import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import facilityRoutes from './routes/facilities';
import dashboardRoutes from './routes/dashboard';
import tradingRoutes from './routes/trading';
import walletRoutes from './routes/wallet';
import copilotRoutes from './routes/copilot';
import governanceRoutes from './routes/governance';
import notificationRoutes from './routes/notifications';
import settingsRoutes from './routes/settings';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for the frontend React SPA
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Routes Mount points
app.use('/api/auth', authRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/trading', tradingRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/copilot', copilotRoutes);
app.use('/api/governance', governanceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/settings', settingsRoutes);

// Simple Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Start listener only if not in a serverless Vercel environment
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`VAYU Backend Server running at http://localhost:${PORT}`);
  });
}

export default app;
