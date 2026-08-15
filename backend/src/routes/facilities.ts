import { Router, Response } from 'express';
import prisma from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all facilities under user's organization
router.get('/', authMiddleware as any, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { organization: true },
    });

    if (!user || !user.organization) {
      res.status(400).json({ error: 'User does not have an active organization.' });
      return;
    }

    const facilities = await prisma.facility.findMany({
      where: { organizationId: user.organization.id },
      orderBy: { createdAt: 'asc' },
    });

    res.json(facilities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch facilities.' });
  }
});

// Register a new facility
router.post('/', authMiddleware as any, async (req: AuthRequest, res: Response) => {
  const { facilityId, name, location, industrialSector, baselineEmissions } = req.body;

  if (!facilityId || !name || !location || !industrialSector || baselineEmissions === undefined) {
    res.status(400).json({ error: 'Missing mandatory registration parameters.' });
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { organization: true },
    });

    if (!user || !user.organization) {
      res.status(400).json({ error: 'User does not have an active organization registered.' });
      return;
    }

    // Determine type label based on sector selection
    let type = 'Mixed Industrial';
    if (industrialSector === 'steel') type = 'Integrated Steel Plant';
    else if (industrialSector === 'cement') type = 'Clinker & Cement';
    else if (industrialSector === 'chem') type = 'Petrochemical Refinery';
    else if (industrialSector === 'grid') type = 'Power Generation (Grid)';

    // Seed realistic efficiency and carbon intensity metrics
    const efficiency = Number((90.0 + Math.random() * 8.0).toFixed(1));
    const carbonIntensity = Number((1.1 + Math.random() * 1.2).toFixed(2));

    const facility = await prisma.facility.create({
      data: {
        organizationId: user.organization.id,
        facilityId,
        name,
        type,
        location,
        coordinates: '21.00, 78.00', // Default center coords if search is empty
        industrialSector,
        baselineEmissions: Number(baselineEmissions),
        efficiency,
        carbonIntensity,
        status: 'ACTIVE',
      },
    });

    // Create a default ledger log for this registration
    await prisma.ledgerEntry.create({
      data: {
        userId: user.id,
        title: `Asset Registered: ${name}`,
        txnId: `REG-${facilityId}-${Math.floor(Math.random() * 1000)}`,
        category: 'MAINTENANCE',
        status: 'SUCCESS',
      },
    });

    res.json({
      message: 'Facility registered successfully.',
      facility,
    });
  } catch (error: any) {
    console.error('Facility registration error:', error);
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'Facility ID is already registered.' });
    } else {
      res.status(500).json({ error: 'Failed to complete facility registration.' });
    }
  }
});

// Get a single facility by ID
router.get('/:id', authMiddleware as any, async (req: AuthRequest, res: Response) => {
  try {
    const facility = await prisma.facility.findUnique({
      where: { id: req.params.id as string },
      include: { emissionsHistory: true }
    });

    if (!facility) {
      res.status(404).json({ error: 'Facility not found.' });
      return;
    }

    res.json(facility);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch facility details.' });
  }
});

export default router;
