import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Get audit logs for user
export const getAuditLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { page = '1', limit = '20', action } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = { userId };
    if (action) where.action = action;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip, take,
      }),
      prisma.auditLog.count({ where })
    ]);

    res.status(200).json({ logs, total, page: parseInt(page as string), totalPages: Math.ceil(total / take) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
};

// Get login history
export const getLoginHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const history = await prisma.loginHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.status(200).json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch login history' });
  }
};

// Generate security report
export const generateSecurityReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const items = await prisma.vaultItem.findMany({ where: { userId } });

    const totalPasswords = items.filter(i => i.type === 'LOGIN').length;
    const weakPasswords = items.filter(i => i.passwordStrength === 'WEAK').length;
    const strongPasswords = items.filter(i => ['GOOD', 'STRONG'].includes(i.passwordStrength ?? '')).length;
    const expiredPasswords = items.filter(i => i.expiryDate && new Date(i.expiryDate) < new Date()).length;

    // Check for reused passwords (simplified: compare encrypted values)
    const pwdSet = new Set<string>();
    let reusedPasswords = 0;
    items.forEach(i => {
      if (i.passwordEncrypted) {
        if (pwdSet.has(i.passwordEncrypted)) reusedPasswords++;
        pwdSet.add(i.passwordEncrypted);
      }
    });

    let securityScore = 100;
    if (totalPasswords > 0) {
      securityScore -= Math.round((weakPasswords / totalPasswords) * 40);
      securityScore -= Math.round((reusedPasswords / totalPasswords) * 30);
      securityScore -= expiredPasswords * 3;
      securityScore = Math.max(0, Math.min(100, securityScore));
    }

    const recommendations: string[] = [];
    if (weakPasswords > 0) recommendations.push(`Update ${weakPasswords} weak password${weakPasswords > 1 ? 's' : ''} immediately.`);
    if (reusedPasswords > 0) recommendations.push(`${reusedPasswords} password${reusedPasswords > 1 ? 's are' : ' is'} reused across multiple sites.`);
    if (expiredPasswords > 0) recommendations.push(`${expiredPasswords} password${expiredPasswords > 1 ? 's have' : ' has'} expired.`);
    if (totalPasswords === 0) recommendations.push('Start adding passwords to your vault for monitoring.');

    const report = await prisma.securityReport.create({
      data: {
        userId, totalPasswords, weakPasswords, strongPasswords,
        reusedPasswords, expiredPasswords, securityScore,
        recommendations: JSON.stringify(recommendations),
      }
    });

    // Update user's security score
    await prisma.user.update({ where: { id: userId }, data: { securityScore } });

    res.status(200).json(report);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate security report' });
  }
};

// Get security report history
export const getSecurityReports = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const reports = await prisma.securityReport.findMany({
      where: { userId },
      orderBy: { generatedAt: 'desc' },
      take: 20,
    });
    res.status(200).json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch security reports' });
  }
};
