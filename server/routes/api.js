import { Router } from 'express';
import mongoose from 'mongoose';
import adminCatalogue from './adminCatalogue.js';
import ProductMedia from '../models/ProductMedia.js';
import { pingDatabase } from '../config/db.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import productRoutes from './productRoutes.js';
import wasteRoutes from './wasteRoutes.js';
import pickupRoutes from './pickupRoutes.js';
import quotationRoutes from './quotationRoutes.js';
import requestRoutes from './requestRoutes.js';
import { subscribe } from '../controllers/newsletterController.js';

const router = Router();

router.get('/health', async (req, res) => {
    const ok = await pingDatabase();
    res.status(ok ? 200 : 503).json({ ok, service: 'recyclo-api', database: ok ? 'connected' : 'unavailable' });
});
router.post('/newsletter', subscribe);
router.use('/auth', authRoutes, userRoutes);
router.use('/products', productRoutes);
router.use('/admin/products', adminCatalogue);
router.get('/product-media/:id', async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404);
    const image = await ProductMedia.findById(req.params.id);
    if (!image) return res.sendStatus(404);
    res.set({ 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
        .type(image.type).send(image.bytes);
});
router.use('/requests', wasteRoutes, pickupRoutes, quotationRoutes);
router.use(requestRoutes);

export default router;
