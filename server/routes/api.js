import { optionalCustomer } from '../middleware/authMiddleware.js';
import { checkDelivery } from '../services/delivery.js';
import { Router } from 'express';
import adminCatalogue from './adminCatalogue.js';
import adminOperations from './adminOperations.js';
import { pingDatabase } from '../config/db.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import productRoutes from './productRoutes.js';
import wasteRoutes from './wasteRoutes.js';
import pickupRoutes from './pickupRoutes.js';
import quotationRoutes from './quotationRoutes.js';
import requestRoutes from './requestRoutes.js';
import { subscribe } from '../controllers/newsletterController.js';
import { checkCoupon } from '../controllers/settingsController.js';
import { getProductMedia } from '../controllers/productController.js';
import { paymentOptions, paymentStatus, startPayment, verifyPayment } from '../controllers/paymentController.js';
import { publishedContent } from '../controllers/storefrontContentController.js';

const router = Router();

router.get('/delivery/:pin', checkDelivery);
router.get('/health', async (req, res) => {
    const ok = await pingDatabase();
    res.status(ok ? 200 : 503).json({ ok, service: 'recyclo-api', database: ok ? 'connected' : 'unavailable' });
});
router.post('/newsletter', subscribe);
router.post('/checkout/coupon', checkCoupon);
router.get('/content/:page', publishedContent);
router.get('/payments/options', paymentOptions);
router.post('/payments/start', optionalCustomer, startPayment);
router.use('/requests', optionalCustomer);
router.post('/payments/status', paymentStatus);
router.post('/payments/verify', verifyPayment);
router.use('/auth', authRoutes, userRoutes);
router.use('/products', productRoutes);
router.use('/admin/products', adminCatalogue);
router.use('/admin', adminOperations);
router.get('/product-media/:id', getProductMedia);
router.use('/requests', wasteRoutes, pickupRoutes, quotationRoutes);
router.use(requestRoutes);

export default router;
