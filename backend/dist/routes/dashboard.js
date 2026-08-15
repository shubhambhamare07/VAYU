"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// 1. Dashboard general KPI metrics
router.get('/metrics', auth_1.authMiddleware, async (req, res) => {
    try {
        const user = await db_1.default.user.findUnique({
            where: { id: req.user.id },
            include: { organization: true },
        });
        if (!user || !user.organization) {
            res.status(400).json({ error: 'User does not have an active organization.' });
            return;
        }
        const orgId = user.organization.id;
        // Fetch user facilities to aggregate dynamic metrics
        const userFacilities = await db_1.default.facility.findMany({
            where: { organizationId: orgId },
        });
        const activeNodes = userFacilities.filter(f => f.status === 'ACTIVE').length;
        const totalNodes = userFacilities.length;
        // Calculate aggregated carbon index based on registered facilities
        // Default base is 4821.5 MT. Add baseline emissions of user's facilities in MT (thousands of tCO2e/yr)
        let userEmissionsContribution = 0;
        userFacilities.forEach(f => {
            userEmissionsContribution += (f.baselineEmissions * (f.efficiency / 100)) / 100000;
        });
        const nationalCarbonIndex = Number((4821.5 + userEmissionsContribution).toFixed(1));
        // Dynamic spot price with subtle variation around $84.20
        const spotPrice = Number((84.20 + (Math.sin(Date.now() / 100000) * 0.45)).toFixed(2));
        // Intensity average
        let avgIntensity = 1.8;
        if (totalNodes > 0) {
            const sumIntensity = userFacilities.reduce((acc, f) => acc + f.carbonIntensity, 0);
            avgIntensity = Number((sumIntensity / totalNodes).toFixed(2));
        }
        res.json({
            nationalCarbonIndex,
            spotPrice,
            activeNodes,
            totalNodes,
            avgIntensity,
            progressPercent: 42,
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard metrics.' });
    }
});
// 2. Cryptographic ledger entries list
router.get('/ledger', auth_1.authMiddleware, async (req, res) => {
    try {
        const ledger = await db_1.default.ledgerEntry.findMany({
            orderBy: { createdAt: 'desc' },
            take: 10,
        });
        res.json(ledger);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch ledger log.' });
    }
});
// 3. Trajectory trends for SVG charts
router.get('/trajectory', auth_1.authMiddleware, async (req, res) => {
    try {
        // Return emissions trajectory data points
        // We map out standard coordinates so that the SVG paths are generated cleanly in frontend
        res.json({
            actual: [
                { year: 2020, emissions: 4.8, offsets: 1.2 },
                { year: 2022, emissions: 4.5, offsets: 1.4 },
                { year: 2024, emissions: 4.2, offsets: 1.8 },
                { year: 2026, emissions: 3.9, offsets: 2.1 },
                { year: 2028, emissions: 3.4, offsets: 2.5 },
                { year: 2030, emissions: 2.8, offsets: 3.0 },
            ],
            businessAsUsual: [
                { year: 2020, emissions: 4.8 },
                { year: 2022, emissions: 5.0 },
                { year: 2024, emissions: 4.9 },
                { year: 2026, emissions: 5.2 },
                { year: 2028, emissions: 5.1 },
                { year: 2030, emissions: 5.4 },
            ],
            netZeroTarget: [
                { year: 2020, emissions: 4.8 },
                { year: 2030, emissions: 1.5 },
            ]
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch trajectory parameters.' });
    }
});
// 4. Cluster analytics & emitters for Heatmap side nav
router.get('/clusters', auth_1.authMiddleware, async (req, res) => {
    try {
        res.json({
            clusters: [
                { name: 'Jamshedpur Zone', sector: 'Steel & Manufacturing', status: 'Critical', value: 14.2, trend: 2.4, trendDir: 'up' },
                { name: 'Angul Basin', sector: 'Aluminum & Power', status: 'Stable', value: 9.8, trend: 0.0, trendDir: 'side' },
                { name: 'Mumbai Metro', sector: 'Mixed Industrial', status: 'Improving', value: 6.5, trend: -1.2, trendDir: 'down' },
            ],
            topEmitters: [
                { name: 'Tata Steel Ltd', value: 8450 },
                { name: 'NTPC Vindhyachal', value: 7210 },
                { name: 'Reliance Jamnagar', value: 5890 },
                { name: 'Hindalco Mahan', value: 4120 },
            ]
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch cluster analytics.' });
    }
});
exports.default = router;
