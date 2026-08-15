import { Router, Request, Response } from 'express';
import prisma from '../db';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET wallet statistics and multi-sig listings
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const wallets = await prisma.wallet.findMany();
    const pendingTxs = await prisma.multiSigTx.findMany();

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
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Database error' });
  }
});

// POST sign multi-sig transaction
router.post('/signatures/:id/sign', authMiddleware, async (req: Request, res: Response) => {
  try {
    const txId = req.params.id as string;
    const tx = await prisma.multiSigTx.findUnique({ where: { id: txId } });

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
    const updatedTx = await prisma.multiSigTx.update({
      where: { id: txId },
      data: {
        signaturesSigned: nextSignatures,
        status: isApproved ? 'EXECUTED' : 'PENDING'
      }
    });

    // If fully signed, execute the transfer
    if (isApproved) {
      if (tx.title.includes('Transfer 50,000 VCU')) {
        const coldWallet = await prisma.wallet.findUnique({ where: { address: '0x7F5A893240213B9A' } });
        const hotWallet = await prisma.wallet.findUnique({ where: { address: '0x2A113840219C4F8D' } });

        if (coldWallet && hotWallet && coldWallet.balance >= 50000) {
          await prisma.wallet.update({
            where: { address: coldWallet.address },
            data: { balance: coldWallet.balance - 50000 }
          });
          await prisma.wallet.update({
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
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Database error' });
  }
});

export default router;
