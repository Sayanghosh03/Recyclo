import { Router } from 'express';
import { requestElectronicsValuation, requestValuation } from '../controllers/wasteController.js';

const router = Router();

router.post('/valuation', requestValuation);
router.post('/electronics', requestElectronicsValuation);

export default router;
