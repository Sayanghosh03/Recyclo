import { Router } from 'express';
import { getProfile, updateAddress } from '../controllers/userController.js';
import requireAuth from '../middleware/authMiddleware.js';

const router = Router();

router.get('/me', requireAuth, getProfile);
router.put('/address', requireAuth, updateAddress);

export default router;
