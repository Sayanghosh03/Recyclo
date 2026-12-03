import { Router } from 'express';
import { requestBulkQuote } from '../controllers/quotationController.js';

const router = Router();

router.post('/bulk-quote', requestBulkQuote);

export default router;
