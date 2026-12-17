import { accountAddresses, accountData, editAccount, reschedule, replyToTicket, endSessions, accountSecurity } from '../controllers/accountController.js';
import { Router } from 'express';
import { getProfile, updateAddress } from '../controllers/userController.js';
import requireAuth from '../middleware/authMiddleware.js';

const router = Router();

router.get('/account', requireAuth, accountData);
router.get('/account/addresses', requireAuth, accountAddresses);
router.patch('/account/:section', requireAuth, editAccount);
router.patch('/account/pickups/:reference', requireAuth, reschedule);
router.post('/account/tickets/:id/replies', requireAuth, replyToTicket);
router.delete('/account/sessions/:id', requireAuth, endSessions);
router.post('/account/security/:action', requireAuth, accountSecurity);
router.delete('/account/security/:action', requireAuth, accountSecurity);
router.get('/me', requireAuth, getProfile);
router.put('/address', requireAuth, updateAddress);

export default router;
