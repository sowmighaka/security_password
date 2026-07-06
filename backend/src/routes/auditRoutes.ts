import { Router } from 'express';
import { getAuditLogs, getLoginHistory, generateSecurityReport, getSecurityReports } from '../controllers/auditController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/logs', getAuditLogs);
router.get('/login-history', getLoginHistory);
router.post('/security-report', generateSecurityReport);
router.get('/security-reports', getSecurityReports);

export default router;
