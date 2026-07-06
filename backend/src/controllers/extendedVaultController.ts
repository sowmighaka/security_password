import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// A generic creator for specialized vault items
export const createSpecializedItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { type, titleEncrypted, dataEncrypted } = req.body;

    if (!['NOTE', 'CARD', 'BANK', 'API_KEY'].includes(type)) {
      res.status(400).json({ error: 'Invalid specialized item type' });
      return;
    }

    const item = await prisma.vaultItem.create({
      data: {
        userId,
        type,
        titleEncrypted,
        dataEncrypted,
      }
    });
    
    res.status(201).json({ id: item.id, message: `${type} created successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
