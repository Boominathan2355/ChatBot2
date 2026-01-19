import { Router } from 'express';
import { updateProfile, getProfile, exportData, deleteAccount } from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/export', exportData);
router.delete('/account', deleteAccount);

export default router;
