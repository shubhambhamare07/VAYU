"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET all past chat messages
router.get('/messages', auth_1.authMiddleware, async (req, res) => {
    try {
        const messages = await db_1.default.copilotMessage.findMany({
            orderBy: { createdAt: 'asc' }
        });
        res.json(messages);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Database error' });
    }
});
// POST send new chat prompt and get AI response
router.post('/chat', auth_1.authMiddleware, async (req, res) => {
    const { text } = req.body;
    if (!text) {
        res.status(400).json({ message: 'Message text is required' });
        return;
    }
    try {
        // 1. Save user prompt
        await db_1.default.copilotMessage.create({
            data: { sender: 'USER', text }
        });
        let copilotText = '';
        let chartData = null;
        const lowerText = text.toLowerCase();
        // Check keywords for specific responses
        if (lowerText.includes('variance') || lowerText.includes('european') || lowerText.includes('frankfurt') || lowerText.includes('milan')) {
            copilotText = "I've analyzed the Q3 telemetry data for European manufacturing facilities compared to Q2. Overall Scope 1 & 2 emissions increased by **14.2% (3,450 tCO2e)**.\n\nThe primary drivers for this variance are:\n\n* **Frankfurt Facility (Scope 1):** +1,200 tCO2e. Unexpected maintenance on primary HVAC systems forced a temporary shift to diesel backup generators for 72 hours.\n* **Milan Facility (Scope 2):** +1,850 tCO2e. Increased production output (+22%) to meet seasonal demand, coupled with a shift in the local grid energy mix (lower renewable percentage during August).";
            chartData = [
                { facility: 'Frankfurt', Q2: 60, Q3: 85 },
                { facility: 'Milan', Q2: 45, Q3: 95 },
                { facility: 'Lyon', Q2: 70, Q3: 65 }
            ];
        }
        else if (lowerText.includes('digital twin') || lowerText.includes('blast furnace') || lowerText.includes('optim')) {
            copilotText = "Based on the blast furnace wireframe simulations, Zone integrity metrics indicate a cooling trend in the Hearth level. I recommend: \n\n* **Increasing PCI Rate** by 12kg/thm to offset hearth cooling.\n* **Reducing blast moisture** by 2g/Nm³ to stabilize cohesive zone flame temperatures.\n\nApplying these parameters should recover +2.4% overall production efficiency.";
        }
        else {
            copilotText = `I have received your query regarding: "${text}". The carbon telemetry stream shows that VAYU registered nodes (Angul Smelter, Jamshedpur Works) are actively syncing. Total Scope 1 offsets are tracking at 1.84 tCO2/t. Let me know if you would like me to compile a forecast or verify audit logs.`;
        }
        // 2. Save copilot response
        const botMessage = await db_1.default.copilotMessage.create({
            data: { sender: 'COPILOT', text: copilotText }
        });
        // 3. Return all messages
        const allMessages = await db_1.default.copilotMessage.findMany({
            orderBy: { createdAt: 'asc' }
        });
        res.json({
            messages: allMessages,
            chartData // Optional payload for UI charts
        });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Database error' });
    }
});
exports.default = router;
