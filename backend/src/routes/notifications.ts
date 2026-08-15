import { Router, Request, Response } from 'express';
import prisma from '../db';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET all notifications
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(notifications);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to fetch alerts' });
  }
});

// POST mark all as read
router.post('/read-all', authMiddleware, async (req: Request, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { status: 'UNREAD' },
      data: { status: 'READ' }
    });
    res.json({ message: 'All notifications marked as read.' });
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to mark read all' });
  }
});

// POST mark one as read
router.post('/:id/read', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.notification.update({
      where: { id: id as string },
      data: { status: 'READ' }
    });
    res.json({ message: 'Notification marked as read.' });
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to update alert' });
  }
});

export default router;
