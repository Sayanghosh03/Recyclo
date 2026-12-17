import { Router } from 'express';
import { createProduct, listCatalogue, readProduct, updateProduct, updatePromotion, updateStock, uploadProductPhoto } from '../controllers/adminCatalogueController.js';
import requireAuth from '../middleware/authMiddleware.js';
import requireAdmin from '../middleware/adminMiddleware.js';

const router = Router();

router.use(requireAuth, requireAdmin);
router.get('/', listCatalogue);
router.post('/', createProduct);
router.post('/media', uploadProductPhoto);
router.get('/:id', readProduct);
router.patch('/:id/promotion', updatePromotion);
router.patch('/:id/stock', updateStock);
router.put('/:id', updateProduct);

export default router;
