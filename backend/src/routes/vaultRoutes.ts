import { Router } from 'express';
import { getItems, createItem, updateItem, deleteItem, getDashboardStats, getCategories, createCategory } from '../controllers/vaultController';
import { createSpecializedItem } from '../controllers/extendedVaultController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Dashboard
router.get('/stats', getDashboardStats);

// Categories
router.get('/categories', getCategories);
router.post('/categories', createCategory);

// CRUD
router.get('/items', getItems);
router.post('/items', createItem);
router.put('/items/:id', updateItem);
router.delete('/items/:id', deleteItem);

// Specialized
router.post('/notes', createSpecializedItem);
router.post('/cards', createSpecializedItem);
router.post('/banks', createSpecializedItem);
router.post('/apikeys', createSpecializedItem);

export default router;
