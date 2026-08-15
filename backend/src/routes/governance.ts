import { Router, Request, Response } from 'express';
import prisma from '../db';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET all reports
router.get('/reports', authMiddleware, async (req: Request, res: Response) => {
  try {
    const reports = await prisma.report.findMany({
      orderBy: { date: 'desc' }
    });
    res.json(reports);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to fetch reports' });
  }
});

// GET report by docId or ID
router.get('/reports/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const report = await prisma.report.findFirst({
      where: {
        OR: [
          { id: id as string },
          { docId: id as string }
        ]
      }
    });

    if (!report) {
      res.status(404).json({ message: 'Compliance report not found' });
      return;
    }

    res.json(report);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to fetch report details' });
  }
});

// POST submit for verification (signs / submits)
router.post('/reports/:id/verify', authMiddleware, async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user.id; // Map authenticated user id

    const report = await prisma.report.findFirst({
      where: {
        OR: [
          { id: id as string },
          { docId: id as string }
        ]
      }
    });

    if (!report) {
      res.status(404).json({ message: 'Compliance report not found' });
      return;
    }

    // Update status to REVIEW
    const updated = await prisma.report.update({
      where: { id: report.id },
      data: { status: 'REVIEW' }
    });

    // Create a blockchain ledger log for the submission audit event
    const randomHex = Math.floor(Math.random() * 65535).toString(16).toUpperCase();
    await prisma.ledgerEntry.create({
      data: {
        userId,
        title: `Compliance Audit submitted: ${report.name}`,
        txnId: `TXN-${randomHex}-AUDIT`,
        category: 'AUDIT',
        status: 'SUCCESS'
      }
    });

    res.json({ message: 'Report submitted to verification registry successfully.', report: updated });
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to verify report' });
  }
});

// GET milestones
router.get('/milestones', authMiddleware, async (req: Request, res: Response) => {
  try {
    const milestones = await prisma.milestone.findMany({
      orderBy: { dueDate: 'asc' }
    });
    res.json(milestones);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to fetch milestones' });
  }
});

// POST new milestone
router.post('/milestones', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { title, description, category, dueDate, status, assignees } = req.body;
    const milestone = await prisma.milestone.create({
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
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to create milestone' });
  }
});

export default router;
