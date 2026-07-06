import { Router } from 'express';
import { shareVaultItem, createEnterpriseUser } from '../controllers/enterpriseController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.post('/share', shareVaultItem);
router.post('/users', createEnterpriseUser);

export default router;
