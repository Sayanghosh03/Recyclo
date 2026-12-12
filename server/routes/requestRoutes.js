import { Router } from 'express';
import { placeOrder } from '../controllers/orderController.js';
import { createContactRequest, submitFeedback, trackRequest } from '../controllers/requestController.js';

const router = Router();

router.post('/requests/contact', createContactRequest);
router.post('/requests/order', placeOrder);
router.post('/requests/feedback', submitFeedback);
router.get('/tracking/:reference', trackRequest);

export default router;
