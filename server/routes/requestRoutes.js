import { Router } from 'express';
import { placeOrder } from '../controllers/orderController.js';
import { createContactRequest, listBusinessReviews, publishBusinessReview, submitFeedback, trackRequest } from '../controllers/requestController.js';
import requireAuth from '../middleware/authMiddleware.js';

const router = Router();

router.post('/requests/contact', createContactRequest);
router.post('/requests/order', placeOrder);
router.post('/requests/feedback', submitFeedback);
router.get('/requests/business-reviews', listBusinessReviews);
router.put('/requests/business-reviews', requireAuth, publishBusinessReview);
router.get('/tracking/:reference', trackRequest);

export default router;
