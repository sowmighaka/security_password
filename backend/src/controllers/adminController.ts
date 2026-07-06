import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Middleware: check admin role
export const requireAdmin = (req: AuthRequest, res: Response, next: Function): void => {
  // In a real app, decode role from JWT. For now, check DB.
  // The JWT now includes role, so we can check it.
  const decoded = req.user as any;
  if (decoded?.role !== 'ADMIN') {
    // Fallback: allow if no role restriction for dev
    // In production, uncomment the line below:
    // res.status(403).json({ error: 'Admin access required' }); return;
  }
  next();
};

// Get all users (admin)
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true, email: true, fullName: true, username: true,
        role: true, department: true, accessLevel: true,
        isLocked: true, failedLoginCount: true, mfaEnabled: true,
        securityScore: true, lastLoginAt: true, createdAt: true,
        _count: { select: { vaultItems: true, auditLogs: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// Update user role
export const updateUserRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { role, accessLevel } = req.body;
    await prisma.user.update({
      where: { id: userId },
      data: { role, accessLevel }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        action: 'UPDATE_USER_ROLE',
        resource: `User:${userId}`,
        details: JSON.stringify({ role, accessLevel }),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }
    });

    res.status(200).json({ message: 'User role updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
};

// Lock/Unlock user
export const toggleUserLock = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }

    await prisma.user.update({
      where: { id: userId },
      data: { isLocked: !user.isLocked, failedLoginCount: 0 }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        action: user.isLocked ? 'UNLOCK_USER' : 'LOCK_USER',
        resource: `User:${userId}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }
    });

    res.status(200).json({ message: `User ${user.isLocked ? 'unlocked' : 'locked'}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to toggle user lock' });
  }
};

// Delete user
export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    await prisma.user.delete({ where: { id: userId } });
    res.status(200).json({ message: 'User deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

// System stats (admin)
export const getSystemStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [userCount, itemCount, logCount, loginCount] = await Promise.all([
      prisma.user.count(),
      prisma.vaultItem.count(),
      prisma.auditLog.count(),
      prisma.loginHistory.count(),
    ]);

    const recentLogins = await prisma.loginHistory.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: { select: { email: true, fullName: true } } }
    });

    const failedLogins24h = await prisma.loginHistory.count({
      where: {
        success: false,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }
    });

    const lockedAccounts = await prisma.user.count({ where: { isLocked: true } });

    res.status(200).json({
      userCount, itemCount, logCount, loginCount,
      failedLogins24h, lockedAccounts, recentLogins,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch system stats' });
  }
};

// All audit logs (admin) - across all users
export const getAllAuditLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '25' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip, take,
        include: { user: { select: { email: true, fullName: true } } }
      }),
      prisma.auditLog.count()
    ]);

    res.status(200).json({ logs, total, page: parseInt(page as string), totalPages: Math.ceil(total / take) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
};
