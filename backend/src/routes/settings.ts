import { Router, Request, Response } from 'express';
import prisma from '../db';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET all api keys
router.get('/keys', authMiddleware, async (req: Request, res: Response) => {
  try {
    const keys = await prisma.apiKey.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(keys);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to retrieve API keys' });
  }
});

// POST generate new api key
router.post('/keys', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) {
      res.status(400).json({ message: 'Name is required' });
      return;
    }

    const randomPart = Math.floor(100000 + Math.random() * 900000).toString();
    const keyPreview = `vayu_${name.toLowerCase().replace(/\s+/g, '_')}_${randomPart}**********`;

    const key = await prisma.apiKey.create({
      data: {
        name,
        keyPreview
      }
    });

    res.status(201).json(key);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to generate key' });
  }
});

// DELETE revoke api key
router.delete('/keys/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.apiKey.delete({
      where: { id: id as string }
    });
    res.json({ message: 'API key revoked successfully.' });
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to delete key' });
  }
});

// GET organization profile & security settings
router.get('/org', authMiddleware, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const org = await prisma.organization.findFirst({
      where: { userId }
    });

    if (!org) {
      res.status(404).json({ message: 'Organization profile not found' });
      return;
    }

    res.json(org);
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to fetch organization settings' });
  }
});

// POST update organization settings (2FA, ipAllowlist, sessionTimeout)
router.post('/org', authMiddleware, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const { require2FA, sessionTimeout, ipAllowlist, entityName, primaryDomain } = req.body;

    const org = await prisma.organization.findFirst({
      where: { userId }
    });

    if (!org) {
      res.status(404).json({ message: 'Organization profile not found' });
      return;
    }

    const updated = await prisma.organization.update({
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
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to update settings' });
  }
});

// GET active users list
router.get('/users', authMiddleware, async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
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
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Failed to list users' });
  }
});

export default router;
