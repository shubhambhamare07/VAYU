"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET all api keys
router.get('/keys', auth_1.authMiddleware, async (req, res) => {
    try {
        const keys = await db_1.default.apiKey.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(keys);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to retrieve API keys' });
    }
});
// POST generate new api key
router.post('/keys', auth_1.authMiddleware, async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            res.status(400).json({ message: 'Name is required' });
            return;
        }
        const randomPart = Math.floor(100000 + Math.random() * 900000).toString();
        const keyPreview = `vayu_${name.toLowerCase().replace(/\s+/g, '_')}_${randomPart}**********`;
        const key = await db_1.default.apiKey.create({
            data: {
                name,
                keyPreview
            }
        });
        res.status(201).json(key);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to generate key' });
    }
});
// DELETE revoke api key
router.delete('/keys/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.apiKey.delete({
            where: { id: id }
        });
        res.json({ message: 'API key revoked successfully.' });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to delete key' });
    }
});
// GET organization profile & security settings
router.get('/org', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const org = await db_1.default.organization.findFirst({
            where: { userId }
        });
        if (!org) {
            res.status(404).json({ message: 'Organization profile not found' });
            return;
        }
        res.json(org);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to fetch organization settings' });
    }
});
// POST update organization settings (2FA, ipAllowlist, sessionTimeout)
router.post('/org', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { require2FA, sessionTimeout, ipAllowlist, entityName, primaryDomain } = req.body;
        const org = await db_1.default.organization.findFirst({
            where: { userId }
        });
        if (!org) {
            res.status(404).json({ message: 'Organization profile not found' });
            return;
        }
        const updated = await db_1.default.organization.update({
            where: { id: org.id },
            data: {
                require2FA: require2FA !== undefined ? require2FA : org.require2FA,
                sessionTimeout: sessionTimeout !== undefined ? sessionTimeout : org.sessionTimeout,
                ipAllowlist: ipAllowlist !== undefined ? ipAllowlist : org.ipAllowlist,
                entityName: entityName !== undefined ? entityName : org.entityName,
                primaryDomain: primaryDomain !== undefined ? primaryDomain : org.primaryDomain
            }
        });
        res.json(updated);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to update settings' });
    }
});
// GET active users list
router.get('/users', auth_1.authMiddleware, async (req, res) => {
    try {
        const users = await db_1.default.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(users);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Failed to list users' });
    }
});
exports.default = router;
