import { Router } from 'express';
import { listProducts } from '../controllers/productController.js';
import { getReviewPhoto, listProductReviews, saveProductReview, setReviewHelpful } from '../controllers/reviewController.js';
import requireAuth from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listProducts);
router.get('/:productKey/reviews', listProductReviews);
router.get('/:productKey/reviews/:reviewId/photos/:index', getReviewPhoto);
router.put('/:productKey/reviews', requireAuth, saveProductReview);
router.put('/:productKey/reviews/:reviewId/helpful', requireAuth, setReviewHelpful);

export default router;
