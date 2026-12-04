import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import productRoutes from './productRoutes.js';
import wasteRoutes from './wasteRoutes.js';
import pickupRoutes from './pickupRoutes.js';
import quotationRoutes from './quotationRoutes.js';
import requestRoutes from './requestRoutes.js';
import { subscribe } from '../controllers/newsletterController.js';

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true, service: 'recyclo-api' }));
router.post('/newsletter', subscribe);
router.use('/auth', authRoutes, userRoutes);
router.use('/products', productRoutes);
router.use('/requests', wasteRoutes, pickupRoutes, quotationRoutes);
router.use(requestRoutes);

export default router;
