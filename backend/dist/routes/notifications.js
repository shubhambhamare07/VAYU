"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET all notifications
router.get('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const notifications = await db_1.default.notification.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(notifications);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to fetch alerts' });
    }
});
// POST mark all as read
router.post('/read-all', auth_1.authMiddleware, async (req, res) => {
    try {
        await db_1.default.notification.updateMany({
            where: { status: 'UNREAD' },
            data: { status: 'READ' }
        });
        res.json({ message: 'All notifications marked as read.' });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to mark read all' });
    }
});
// POST mark one as read
router.post('/:id/read', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.notification.update({
            where: { id: id },
            data: { status: 'READ' }
        });
        res.json({ message: 'Notification marked as read.' });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to update alert' });
    }
});
exports.default = router;
