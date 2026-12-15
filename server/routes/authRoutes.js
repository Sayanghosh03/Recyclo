import { optionalCustomer } from '../middleware/authMiddleware.js';
import { Router } from 'express';
import { forgetRememberedSession, login, providerLogin, register, restoreRememberedSession } from '../controllers/authController.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/provider', providerLogin);
router.post('/session/:scope', restoreRememberedSession);
router.delete('/session/:scope', optionalCustomer, forgetRememberedSession);

export default router;
