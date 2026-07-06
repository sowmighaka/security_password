import { Router } from 'express';
import { getAllUsers, updateUserRole, toggleUserLock, deleteUser, getSystemStats, getAllAuditLogs } from '../controllers/adminController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/users', getAllUsers);
router.put('/users/:userId/role', updateUserRole);
router.put('/users/:userId/lock', toggleUserLock);
router.delete('/users/:userId', deleteUser);
router.get('/stats', getSystemStats);
router.get('/logs', getAllAuditLogs);

export default router;
