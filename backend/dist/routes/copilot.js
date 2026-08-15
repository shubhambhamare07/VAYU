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
        if (lowerText.includes('kalinganagar') || lowerText.includes('analyze kalinganagar')) {
            copilotText = `### VAYU AI Copilot Anomaly Report
**Analysis on Kalinganagar Plant Emissions (Scope 1 & 2)**

* **Recommendation**: Optimize the sintering gas heat recovery loops and replace current efficiency burner tips in Phase I.
* **Estimated Impact**: Scope 1 reduction of **-14,500 tCO₂e / Yr** (Approx 5.4% plant-wide total).
* **Supporting Metrics**: 
  * Current Intensity: **2.38 tCO₂/t** raw steel.
  * Compliance Cap: **1.80 tCO₂/t** raw steel.
  * Critical Alert: Particulate matter exceeded baseline threshold twice during Q3 purge cycles.
* **Next Action**: [Draft Engineering Work Order](file:///dashboard/facilities) for the heat capture revamp.`;
        }
        else if (lowerText.includes('reduce scope 1') || lowerText.includes('scope 1')) {
            copilotText = `### Scope 1 Emissions Abatement Roadmap
**Targeted Abatement Strategy for Steel & Cement Production Hubs**

* **Recommendation**: 
  1. Increase hydrogen tuyere injection rate to 25% in the primary blast furnaces.
  2. Substitute 20% pulverized coal with biomass auxiliary fuels in steam generation.
  3. Retrieve thermal energy from slag dump zones to pre-heat combustion air.
* **Estimated Impact**: Net Scope 1 reduction of **18.4% (approx. 72,000 tCO₂e / Yr)**.
* **Supporting Metrics**: 
  * Baseline Scope 1: **4,200,000 tCO₂e / Yr** (Jamshedpur Works).
  * Marginal Abatement Cost (MAC): **₹1,620 per tCO₂** avoided.
* **Next Action**: Execute a fuel mixture simulation in the [Digital Twin Module](file:///dashboard/digital-twin).`;
        }
        else if (lowerText.includes('hydrogen') || lowerText.includes('simulate 25%') || lowerText.includes('injection')) {
            copilotText = `### Digital Twin Simulation: 25% Hydrogen Injection
**Simulating BF-04 Blast Tuyere Adjustments**

* **Recommendation**: Inject clean green hydrogen gas at a flow rate of **45,000 Nm³/h** into Blast Furnace BF-04.
* **Estimated Impact**: 
  * Carbon intensity drops from **2.10** to **1.68 tCO₂/t steel** (-20% Reduction).
  * Avoids **₹1.45 Crore/month** in future CCTS penalty taxes.
* **Supporting Metrics**: 
  * Hearth flame temp remains within safety threshold: **1650°C**.
  * Off-gas carbon fraction decreases by **24.2%**.
* **Next Action**: Send parameter payload directly to [BF-04 PLC Control](file:///dashboard/digital-twin).`;
        }
        else if (lowerText.includes('cbam') || lowerText.includes('draft cbam') || lowerText.includes('report')) {
            copilotText = `### Regulatory Intel: CBAM Draft Pack
**Automated Carbon Border Adjustment Mechanism (CBAM) Reporting**

* **Recommendation**: Draft CBAM quarterly declarations for iron, steel, and aluminum products exported to EU customs ports.
* **Estimated Impact**: Mitigates potential audit delays and ensures complete regulatory validation (protection against **€1.2M** tariff penalty liability).
* **Supporting Metrics**: 
  * Embedded Carbon: **1.98 tCO₂/t** (Refinery), **2.10 tCO₂/t** (Steel).
  * EU ETS Current Price Benchmark: **€85.00/tCO₂**.
* **Next Action**: Download verified ISO 14064 audit evidence from [Reports Tab](file:///dashboard/reports).`;
        }
        else if (lowerText.includes('variance') || lowerText.includes('european') || lowerText.includes('frankfurt') || lowerText.includes('milan')) {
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
