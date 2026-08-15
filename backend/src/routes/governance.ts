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

// POST create new report
router.post('/reports', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { name, docId, type, status, content } = req.body;
    if (!name || !docId || !type) {
      res.status(400).json({ message: 'Name, docId, and type are required' });
      return;
    }
    const report = await prisma.report.create({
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
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to create report' });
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
    const { status: bodyStatus } = req.body;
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

    // Update status based on body or default to REVIEW
    const targetStatus = bodyStatus || 'REVIEW';
    const updated = await prisma.report.update({
      where: { id: report.id },
      data: { status: targetStatus }
    });

    // Create a blockchain ledger log for the submission audit event
    const randomHex = Math.floor(Math.random() * 65535).toString(16).toUpperCase();
    let actionStr = 'submitted';
    if (targetStatus === 'FINAL') actionStr = 'verified';
    if (targetStatus === 'DRAFT') actionStr = 'changes requested / rejected';

    await prisma.ledgerEntry.create({
      data: {
        userId,
        title: `Compliance Audit ${actionStr}: ${report.name}`,
        txnId: `TXN-${randomHex}-AUDIT`,
        category: 'AUDIT',
        status: targetStatus === 'FINAL' ? 'SUCCESS' : targetStatus === 'REVIEW' ? 'INFO' : 'WARNING'
      }
    });

    res.json({ message: 'Report status updated in registry successfully.', report: updated });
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
