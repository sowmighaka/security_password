import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Get profile
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, fullName: true, username: true,
        mobileNumber: true, role: true, department: true,
        accessLevel: true, theme: true, mfaEnabled: true,
        securityScore: true, profilePicture: true,
        lastLoginAt: true, createdAt: true, updatedAt: true,
        _count: { select: { vaultItems: true, auditLogs: true } }
      }
    });
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// Update profile
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { fullName, username, mobileNumber, mfaEnabled, profilePicture, theme } = req.body;

    await prisma.user.update({
      where: { id: userId },
      data: { fullName, username, mobileNumber, mfaEnabled, profilePicture, theme }
    });

    await prisma.auditLog.create({
      data: { userId, action: 'UPDATE_PROFILE', ipAddress: req.ip, userAgent: req.headers['user-agent'] }
    });

    res.status(200).json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Update settings (theme, etc.)
export const updateSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { theme, mfaEnabled } = req.body;

    await prisma.user.update({
      where: { id: userId },
      data: { theme, mfaEnabled }
    });

    res.status(200).json({ message: 'Settings updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};
