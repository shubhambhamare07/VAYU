"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Login route
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
    }
    try {
        const user = await db_1.default.user.findUnique({
            where: { email },
            include: { organization: true },
        });
        if (!user) {
            res.status(401).json({ error: 'Invalid email or password.' });
            return;
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            res.status(401).json({ error: 'Invalid email or password.' });
            return;
        }
        const token = (0, auth_1.generateToken)({ id: user.id, email: user.email, role: user.role });
        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                onboardingStep: user.onboardingStep,
                organization: user.organization,
            },
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error during authentication.' });
    }
});
// Get current user profile
router.get('/me', auth_1.authMiddleware, async (req, res) => {
    try {
        const user = await db_1.default.user.findUnique({
            where: { id: req.user.id },
            include: { organization: true },
        });
        if (!user) {
            res.status(404).json({ error: 'User not found.' });
            return;
        }
        res.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                onboardingStep: user.onboardingStep,
                organization: user.organization,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error fetching profile.' });
    }
});
// Onboarding: Select Role
router.post('/onboarding/role', auth_1.authMiddleware, async (req, res) => {
    const { role } = req.body;
    if (!role) {
        res.status(400).json({ error: 'Role selection is required.' });
        return;
    }
    try {
        const updatedUser = await db_1.default.user.update({
            where: { id: req.user.id },
            data: {
                role,
                onboardingStep: 'ORG_SETUP',
            },
            include: { organization: true },
        });
        res.json({
            message: 'Role saved successfully.',
            user: {
                id: updatedUser.id,
                email: updatedUser.email,
                name: updatedUser.name,
                role: updatedUser.role,
                onboardingStep: updatedUser.onboardingStep,
                organization: updatedUser.organization,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to save role during onboarding.' });
    }
});
// Onboarding: Setup Organization
router.post('/onboarding/org', auth_1.authMiddleware, async (req, res) => {
    const { entityName, tradingName, gstin, industry, addressLine1, addressLine2, city, state, zip, country, } = req.body;
    if (!entityName || !gstin || !industry || !addressLine1 || !city || !state || !zip || !country) {
        res.status(400).json({ error: 'All mandatory organization fields are required.' });
        return;
    }
    try {
        // Create or update organization
        const org = await db_1.default.organization.upsert({
            where: { userId: req.user.id },
            update: {
                entityName,
                tradingName,
                gstin,
                industry,
                addressLine1,
                addressLine2,
                city,
                state,
                zip,
                country,
            },
            create: {
                userId: req.user.id,
                entityName,
                tradingName,
                gstin,
                industry,
                addressLine1,
                addressLine2,
                city,
                state,
                zip,
                country,
            },
        });
        // Update user onboarding status
        const updatedUser = await db_1.default.user.update({
            where: { id: req.user.id },
            data: {
                onboardingStep: 'COMPLETED',
            },
            include: { organization: true },
        });
        res.json({
            message: 'Organization registered successfully.',
            user: {
                id: updatedUser.id,
                email: updatedUser.email,
                name: updatedUser.name,
                role: updatedUser.role,
                onboardingStep: updatedUser.onboardingStep,
                organization: updatedUser.organization,
            },
        });
    }
    catch (error) {
        console.error('Org onboarding error:', error);
        if (error.code === 'P2002') {
            res.status(400).json({ error: 'GSTIN is already registered for another entity.' });
        }
        else {
            res.status(500).json({ error: 'Failed to complete organization onboarding.' });
        }
    }
});
exports.default = router;
