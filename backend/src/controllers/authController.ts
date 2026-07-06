import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      email,
      masterPasswordHash,
      encryptedMasterKey,
      rsaPublicKey,
      encryptedRsaPrivateKey,
      masterKeySalt
    } = req.body;

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const serverSideHash = await argon2.hash(masterPasswordHash);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: serverSideHash,
        masterKeySalt,
        masterKeyEncrypted: encryptedMasterKey,
        rsaPublicKey,
        rsaPrivateKeyEncrypted: encryptedRsaPrivateKey,
      }
    });

    // Create default categories for the user
    const defaultCategories = [
      { name: 'Social Media', icon: 'users', color: '#3B82F6' },
      { name: 'Email', icon: 'mail', color: '#EF4444' },
      { name: 'Finance', icon: 'credit-card', color: '#10B981' },
      { name: 'Work', icon: 'briefcase', color: '#F59E0B' },
      { name: 'Shopping', icon: 'shopping-bag', color: '#8B5CF6' },
      { name: 'Development', icon: 'code', color: '#06B6D4' },
    ];

    await prisma.category.createMany({
      data: defaultCategories.map(c => ({ ...c, userId: user.id }))
    });

    // Log registration
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'REGISTER',
        details: JSON.stringify({ email }),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }
    });

    res.status(201).json({ userId: user.id, message: 'User registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, masterPasswordHash } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Check if account is locked
    if (user.isLocked) {
      res.status(423).json({ error: 'Account is locked due to too many failed attempts. Contact admin.' });
      return;
    }

    const isValid = await argon2.verify(user.passwordHash, masterPasswordHash);

    // Log login attempt
    await prisma.loginHistory.create({
      data: {
        userId: user.id,
        success: isValid,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }
    });

    if (!isValid) {
      const newCount = user.failedLoginCount + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: newCount,
          isLocked: newCount >= 5,
        }
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'LOGIN_FAILED',
          details: JSON.stringify({ attempt: newCount }),
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        }
      });

      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Reset failed count on success
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lastLoginAt: new Date() }
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }
    });

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        theme: user.theme,
        mfaEnabled: user.mfaEnabled,
        securityScore: user.securityScore,
        profilePicture: user.profilePicture,
      },
      encryptedMasterKey: user.masterKeyEncrypted,
      rsaPublicKey: user.rsaPublicKey,
      encryptedRsaPrivateKey: user.rsaPrivateKeyEncrypted,
      masterKeySalt: user.masterKeySalt
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error during login' });
  }
};

// Get current user profile
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, fullName: true, username: true, mobileNumber: true,
        role: true, department: true, accessLevel: true, theme: true,
        mfaEnabled: true, securityScore: true, profilePicture: true,
        lastLoginAt: true, createdAt: true, updatedAt: true,
        _count: { select: { vaultItems: true } }
      }
    });
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
