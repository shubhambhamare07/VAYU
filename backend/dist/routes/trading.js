"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET all trading assets
router.get('/assets', auth_1.authMiddleware, async (req, res) => {
    try {
        const assets = await db_1.default.tradingAsset.findMany();
        res.json(assets);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Database error' });
    }
});
// GET single asset details
router.get('/assets/:symbol', auth_1.authMiddleware, async (req, res) => {
    try {
        const asset = await db_1.default.tradingAsset.findUnique({
            where: { symbol: req.params.symbol }
        });
        if (!asset) {
            res.status(404).json({ message: 'Asset not found' });
            return;
        }
        res.json(asset);
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Database error' });
    }
});
// POST execute trade order
router.post('/order', auth_1.authMiddleware, async (req, res) => {
    const { symbol, direction, amount, price } = req.body;
    if (!symbol || !direction || !amount || !price) {
        res.status(400).json({ message: 'Missing order execution parameters' });
        return;
    }
    const orderValue = parseFloat(amount) * parseFloat(price);
    try {
        // 1. Fetch user wallets
        const hotWallet = await db_1.default.wallet.findUnique({ where: { address: '0x2A113840219C4F8D' } });
        const cashWallet = await db_1.default.wallet.findUnique({ where: { address: '0x9D523840211E524A' } });
        if (!hotWallet || !cashWallet) {
            res.status(400).json({ message: 'Active trading portfolios not configured' });
            return;
        }
        const isBuy = direction.toUpperCase() === 'BUY';
        // 2. Perform balance checks & updates
        if (isBuy) {
            if (cashWallet.balance < orderValue) {
                res.status(400).json({ message: 'Insufficient cash reserves' });
                return;
            }
            // Update balances
            await db_1.default.wallet.update({
                where: { address: cashWallet.address },
                data: { balance: cashWallet.balance - orderValue }
            });
            await db_1.default.wallet.update({
                where: { address: hotWallet.address },
                data: { balance: hotWallet.balance + parseFloat(amount) }
            });
        }
        else {
            if (hotWallet.balance < parseFloat(amount)) {
                res.status(400).json({ message: 'Insufficient carbon inventory' });
                return;
            }
            // Update balances
            await db_1.default.wallet.update({
                where: { address: hotWallet.address },
                data: { balance: hotWallet.balance - parseFloat(amount) }
            });
            await db_1.default.wallet.update({
                where: { address: cashWallet.address },
                data: { balance: cashWallet.balance + orderValue }
            });
        }
        // 3. Create a cryptographic transaction ledger entry
        const txnId = `TXN-${Math.floor(1000 + Math.random() * 9000)}-${direction.substring(0, 2).toUpperCase()}`;
        await db_1.default.ledgerEntry.create({
            data: {
                userId: req.user.id,
                title: `${direction.toUpperCase()} ${parseFloat(amount).toLocaleString()} ${symbol} @ $${price}`,
                txnId,
                category: 'TRANSFER',
                status: 'SUCCESS'
            }
        });
        res.json({
            message: 'Order committed to ledger successfully',
            txnId,
            orderValue,
            direction
        });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Database error during trade settlement' });
    }
});
exports.default = router;
