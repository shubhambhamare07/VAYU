"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = __importDefault(require("./routes/auth"));
const facilities_1 = __importDefault(require("./routes/facilities"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const trading_1 = __importDefault(require("./routes/trading"));
const wallet_1 = __importDefault(require("./routes/wallet"));
const copilot_1 = __importDefault(require("./routes/copilot"));
const governance_1 = __importDefault(require("./routes/governance"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const settings_1 = __importDefault(require("./routes/settings"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Enable CORS for the frontend React SPA
app.use((0, cors_1.default)({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express_1.default.json());
// Routes Mount points
app.use('/api/auth', auth_1.default);
app.use('/api/facilities', facilities_1.default);
app.use('/api/dashboard', dashboard_1.default);
app.use('/api/trading', trading_1.default);
app.use('/api/wallet', wallet_1.default);
app.use('/api/copilot', copilot_1.default);
app.use('/api/governance', governance_1.default);
app.use('/api/notifications', notifications_1.default);
app.use('/api/settings', settings_1.default);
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
exports.default = app;
