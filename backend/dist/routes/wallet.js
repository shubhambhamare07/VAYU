"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET wallet statistics and multi-sig listings
router.get('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const wallets = await db_1.default.wallet.findMany();
        const pendingTxs = await db_1.default.multiSigTx.findMany();
        // Aggregate values
        const carbonInventory = wallets
            .filter((w) => w.assetSymbol === 'VCU')
            .reduce((sum, w) => sum + w.balance, 0);
        const fiatReserves = wallets
            .filter((w) => w.assetSymbol === 'USDC')
            .reduce((sum, w) => sum + w.balance, 0);
        // Dynamic AUM calculation: VCU quantity * $42.85 (spot VNC) + fiat reserves
        const spotVNC = 42.85;
        const totalAUM = carbonInventory * spotVNC + fiatReserves;
        res.json({
            wallets,
            pendingTxs,
            carbonInventory,
            fiatReserves,
            totalAUM
        });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Database error' });
    }
});
// POST sign multi-sig transaction
router.post('/signatures/:id/sign', auth_1.authMiddleware, async (req, res) => {
    try {
        const txId = req.params.id;
        const tx = await db_1.default.multiSigTx.findUnique({ where: { id: txId } });
        if (!tx) {
            res.status(404).json({ message: 'Transaction request not found' });
            return;
        }
        if (tx.status !== 'PENDING') {
            res.status(400).json({ message: 'Transaction already signed/executed' });
            return;
        }
        const nextSignatures = tx.signaturesSigned + 1;
        const isApproved = nextSignatures >= tx.signaturesRequired;
        // Update signature count
        const updatedTx = await db_1.default.multiSigTx.update({
            where: { id: txId },
            data: {
                signaturesSigned: nextSignatures,
                status: isApproved ? 'EXECUTED' : 'PENDING'
            }
        });
        // If fully signed, execute the transfer
        if (isApproved) {
            if (tx.title.includes('Transfer 50,000 VCU')) {
                const coldWallet = await db_1.default.wallet.findUnique({ where: { address: '0x7F5A893240213B9A' } });
                const hotWallet = await db_1.default.wallet.findUnique({ where: { address: '0x2A113840219C4F8D' } });
                if (coldWallet && hotWallet && coldWallet.balance >= 50000) {
                    await db_1.default.wallet.update({
                        where: { address: coldWallet.address },
                        data: { balance: coldWallet.balance - 50000 }
                    });
                    await db_1.default.wallet.update({
                        where: { address: hotWallet.address },
                        data: { balance: hotWallet.balance + 50000 }
                    });
                }
            }
        }
        res.json({
            message: isApproved ? 'Transaction executed successfully' : 'Signature submitted successfully',
            tx: updatedTx
        });
    }
    catch (err) {
        res.status(500).json({ message: err.message || 'Database error' });
    }
});
exports.default = router;
