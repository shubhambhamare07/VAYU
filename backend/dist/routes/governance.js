"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET all reports
router.get('/reports', auth_1.authMiddleware, async (req, res) => {
    try {
        const reports = await db_1.default.report.findMany({
            orderBy: { date: 'desc' }
        });
        res.json(reports);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to fetch reports' });
    }
});
// POST create new report
router.post('/reports', auth_1.authMiddleware, async (req, res) => {
    try {
        const { name, docId, type, status, content } = req.body;
        if (!name || !docId || !type) {
            res.status(400).json({ message: 'Name, docId, and type are required' });
            return;
        }
        const report = await db_1.default.report.create({
            data: {
                name,
                docId,
                type,
                status: status || 'DRAFT',
                content: content || '',
                scope1: parseFloat((12450.8 + (Math.random() - 0.5) * 500).toFixed(1)),
                scope2: parseFloat((8920.4 + (Math.random() - 0.5) * 300).toFixed(1)),
                intensity: parseFloat((0.42 + (Math.random() - 0.5) * 0.05).toFixed(2))
            }
        });
        res.status(201).json(report);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to create report' });
    }
});
// GET report by docId or ID
router.get('/reports/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const report = await db_1.default.report.findFirst({
            where: {
                OR: [
                    { id: id },
                    { docId: id }
                ]
            }
        });
        if (!report) {
            res.status(404).json({ message: 'Compliance report not found' });
            return;
        }
        res.json(report);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to fetch report details' });
    }
});
// POST submit for verification (signs / submits)
router.post('/reports/:id/verify', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { status: bodyStatus } = req.body;
        const userId = req.user.id; // Map authenticated user id
        const report = await db_1.default.report.findFirst({
            where: {
                OR: [
                    { id: id },
                    { docId: id }
                ]
            }
        });
        if (!report) {
            res.status(404).json({ message: 'Compliance report not found' });
            return;
        }
        // Update status based on body or default to REVIEW
        const targetStatus = bodyStatus || 'REVIEW';
        const updated = await db_1.default.report.update({
            where: { id: report.id },
            data: { status: targetStatus }
        });
        // Create a blockchain ledger log for the submission audit event
        const randomHex = Math.floor(Math.random() * 65535).toString(16).toUpperCase();
        let actionStr = 'submitted';
        if (targetStatus === 'FINAL')
            actionStr = 'verified';
        if (targetStatus === 'DRAFT')
            actionStr = 'changes requested / rejected';
        await db_1.default.ledgerEntry.create({
            data: {
                userId,
                title: `Compliance Audit ${actionStr}: ${report.name}`,
                txnId: `TXN-${randomHex}-AUDIT`,
                category: 'AUDIT',
                status: targetStatus === 'FINAL' ? 'SUCCESS' : targetStatus === 'REVIEW' ? 'INFO' : 'WARNING'
            }
        });
        res.json({ message: 'Report status updated in registry successfully.', report: updated });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to verify report' });
    }
});
// GET milestones
router.get('/milestones', auth_1.authMiddleware, async (req, res) => {
    try {
        const milestones = await db_1.default.milestone.findMany({
            orderBy: { dueDate: 'asc' }
        });
        res.json(milestones);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to fetch milestones' });
    }
});
// POST new milestone
router.post('/milestones', auth_1.authMiddleware, async (req, res) => {
    try {
        const { title, description, category, dueDate, status, assignees } = req.body;
        const milestone = await db_1.default.milestone.create({
            data: {
                title,
                description,
                category,
                dueDate: new Date(dueDate),
                status: status || 'UPCOMING',
                assignees: assignees || 'System'
            }
        });
        res.status(201).json(milestone);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to create milestone' });
    }
});
exports.default = router;
