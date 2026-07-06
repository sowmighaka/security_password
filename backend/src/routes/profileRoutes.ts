import { Router } from 'express';
import { getProfile, updateProfile, updateSettings } from '../controllers/profileController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/settings', updateSettings);

export default router;
