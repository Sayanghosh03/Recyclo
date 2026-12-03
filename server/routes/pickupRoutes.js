import { Router } from 'express';
import { requestPickup } from '../controllers/pickupController.js';

const router = Router();

router.post('/pickup', requestPickup);

export default router;
