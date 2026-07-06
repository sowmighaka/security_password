import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Get all vault items for user
export const getItems = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { type, category, search, favorite } = req.query;

    const where: any = { userId };
    if (type && type !== 'ALL') where.type = type;
    if (category) where.categoryId = category;
    if (favorite === 'true') where.isFavorite = true;
    if (search) {
      where.OR = [
        { titleEncrypted: { contains: search as string } },
        { usernameEncrypted: { contains: search as string } },
        { url: { contains: search as string } },
        { tags: { contains: search as string } },
      ];
    }

    const items = await prisma.vaultItem.findMany({
      where,
      include: { category: true },
      orderBy: { lastModified: 'desc' }
    });
    res.status(200).json(items);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch vault items' });
  }
};

// Create vault item
export const createItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const {
      folderId, categoryId, type, titleEncrypted, usernameEncrypted,
      passwordEncrypted, notesEncrypted, dataEncrypted, url, tags,
      expiryDate, passwordStrength
    } = req.body;

    const item = await prisma.vaultItem.create({
      data: {
        userId, folderId, categoryId, type, titleEncrypted,
        usernameEncrypted, passwordEncrypted, notesEncrypted,
        dataEncrypted, url, tags, expiryDate: expiryDate ? new Date(expiryDate) : null,
        passwordStrength,
      }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'CREATE_ITEM',
        resource: `VaultItem:${item.id}`,
        details: JSON.stringify({ type, title: titleEncrypted }),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }
    });

    res.status(201).json({ id: item.id, message: 'Item created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create vault item' });
  }
};

// Update vault item
export const updateItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const id = req.params.id;
    const {
      folderId, categoryId, titleEncrypted, usernameEncrypted,
      passwordEncrypted, notesEncrypted, dataEncrypted, url,
      tags, isFavorite, expiryDate, passwordStrength
    } = req.body;

    const existing = await prisma.vaultItem.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      res.status(404).json({ error: 'Item not found' }); return;
    }

    await prisma.vaultItem.update({
      where: { id },
      data: {
        folderId, categoryId, titleEncrypted, usernameEncrypted,
        passwordEncrypted, notesEncrypted, dataEncrypted, url,
        tags, isFavorite, expiryDate: expiryDate ? new Date(expiryDate) : undefined,
        passwordStrength, lastModified: new Date()
      }
    });

    await prisma.auditLog.create({
      data: { userId, action: 'UPDATE_ITEM', resource: `VaultItem:${id}`, ipAddress: req.ip, userAgent: req.headers['user-agent'] }
    });

    res.status(200).json({ message: 'Item updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update vault item' });
  }
};

// Delete vault item
export const deleteItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const id = req.params.id;

    const existing = await prisma.vaultItem.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      res.status(404).json({ error: 'Item not found' }); return;
    }

    await prisma.vaultItem.delete({ where: { id } });

    await prisma.auditLog.create({
      data: { userId, action: 'DELETE_ITEM', resource: `VaultItem:${id}`, ipAddress: req.ip, userAgent: req.headers['user-agent'] }
    });

    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete vault item' });
  }
};

// Get dashboard stats
export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const items = await prisma.vaultItem.findMany({ where: { userId } });
    const total = items.length;
    const weak = items.filter(i => i.passwordStrength === 'WEAK').length;
    const fair = items.filter(i => i.passwordStrength === 'FAIR').length;
    const strong = items.filter(i => ['GOOD', 'STRONG'].includes(i.passwordStrength ?? '')).length;
    const expired = items.filter(i => i.expiryDate && new Date(i.expiryDate) < new Date()).length;
    const favorites = items.filter(i => i.isFavorite).length;

    // Type distribution
    const typeCounts: Record<string, number> = {};
    items.forEach(i => { typeCounts[i.type] = (typeCounts[i.type] || 0) + 1; });

    // Strength distribution
    const strengthCounts: Record<string, number> = { WEAK: weak, FAIR: fair, GOOD: 0, STRONG: 0 };
    items.forEach(i => {
      if (i.passwordStrength === 'GOOD') strengthCounts.GOOD++;
      if (i.passwordStrength === 'STRONG') strengthCounts.STRONG++;
    });

    // Security score calculation
    let score = 100;
    if (total > 0) {
      const weakRatio = weak / total;
      score = Math.max(0, Math.round(100 - (weakRatio * 60) - (expired * 5)));
    }

    // Recent activity
    const recentLogs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    res.status(200).json({
      total, weak, fair, strong, expired, favorites, score,
      typeCounts, strengthCounts, recentActivity: recentLogs,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

// Get categories
export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const categories = await prisma.category.findMany({
      where: { userId },
      include: { _count: { select: { vaultItems: true } } },
      orderBy: { name: 'asc' }
    });
    res.status(200).json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// Create category
export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { name, icon, color } = req.body;
    const category = await prisma.category.create({
      data: { userId, name, icon, color }
    });
    res.status(201).json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};
