import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

export const shareVaultItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const senderId = req.user!.userId;
    const { recipientEmail, itemId, permissionType, expiresAt } = req.body;

    // 1. Find recipient
    const recipient = await prisma.user.findUnique({ where: { email: recipientEmail } });
    if (!recipient) {
      res.status(404).json({ error: 'Recipient not found' });
      return;
    }

    // 2. Verify item ownership
    const item = await prisma.vaultItem.findUnique({ where: { id: itemId } });
    if (!item || item.userId !== senderId) {
      res.status(403).json({ error: 'Unauthorized to share this item' });
      return;
    }

    // 3. Create Share record
    const share = await prisma.passwordShare.create({
      data: {
        itemId,
        senderId,
        receiverId: recipient.id,
        permissionType,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      }
    });

    res.status(201).json({ message: 'Item shared successfully', shareId: share.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error sharing item' });
  }
};

export const createEnterpriseUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const adminId = req.user!.userId;
    // For MVP, just assume sender is Admin. In reality, check role.
    const { employeeName, employeeEmail, department, role, accessLevel } = req.body;

    // Normally we'd send an invite email, but here we just create a placeholder
    const user = await prisma.user.create({
      data: {
        email: employeeEmail,
        fullName: employeeName,
        department,
        role,
        accessLevel,
        // Placeholders for auth data since user hasn't registered yet
        passwordHash: 'INVITED',
        masterKeySalt: 'INVITED',
        masterKeyEncrypted: 'INVITED',
        rsaPublicKey: 'INVITED',
        rsaPrivateKeyEncrypted: 'INVITED'
      }
    });

    res.status(201).json({ message: 'Enterprise user created', userId: user.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error creating user' });
  }
};
