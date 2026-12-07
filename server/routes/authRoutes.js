import { Router } from 'express';
import { login, providerLogin, register } from '../controllers/authController.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/provider', providerLogin);

export default router;
