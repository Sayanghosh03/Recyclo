import { coverage, changeCoverage } from '../services/delivery.js';
import { Router } from 'express';
import { adminLogin, createCustomer } from '../controllers/authController.js';
import { attachCustomer, listOperations, overview, pickupCalendar, readOperation, scheduleValuationPickup, searchAdmin, updateOperation } from '../controllers/adminOperationsController.js';
import { placeOrder } from '../controllers/orderController.js';
import { paymentMode } from '../services/razorpayCheckout.js';
import { directUpiRecipient } from '../services/upiPayment.js';
import { requestPickup } from '../controllers/pickupController.js';
import { requestBulkQuote } from '../controllers/quotationController.js';
import { createContactRequest } from '../controllers/requestController.js';
import { requestValuation } from '../controllers/wasteController.js';
import { contentIndex, readContent, saveContent } from '../controllers/storefrontContentController.js';
import requireAdmin from '../middleware/adminMiddleware.js';
import requireAuth from '../middleware/authMiddleware.js';
import { getPreferences, savePreferences, readCheckoutSettings, updateCheckoutSettings } from '../controllers/settingsController.js';

const router = Router();

router.post('/login', adminLogin);
router.use(requireAuth, requireAdmin);
router.get('/preferences', getPreferences);
router.put('/preferences', savePreferences);
router.get('/checkout-settings', readCheckoutSettings);
router.put('/checkout-settings', updateCheckoutSettings);
router.get('/delivery', coverage);
router.patch('/delivery', changeCoverage);
router.get('/overview', overview);
router.get('/search', searchAdmin);
router.get('/pickup-calendar', pickupCalendar);
router.get('/integrations', (req, res) => {
    const configured = name => Boolean(process.env[name]?.trim());
    const mode = paymentMode();
    res.set('Cache-Control', 'no-store').json({
        checkout: Boolean(mode),
        directUpi: directUpiRecipient(),
        webhook: configured('RAZORPAY_WEBHOOK_SECRET'),
        inlineQr: mode === 'live' && process.env.RAZORPAY_UPI_QR_ENABLED === 'true',
        google: configured('FIREBASE_PROJECT_ID'),
    });
});
router.get('/content', contentIndex);
router.get('/content/:page', readContent);
router.put('/content/:page', saveContent);
router.get('/operations/:section', listOperations);
router.get('/operations/:section/:id', readOperation);
router.patch('/operations/:section/:id', updateOperation);
router.post('/operations/orders', attachCustomer, placeOrder);
router.post('/operations/waste', attachCustomer, requestValuation);
router.post('/operations/waste/:id/pickup', scheduleValuationPickup);
router.post('/operations/bulk', attachCustomer, requestBulkQuote);
router.post('/operations/pickups', attachCustomer, requestPickup);
router.post('/operations/support', attachCustomer, createContactRequest);
router.post('/operations/customers', createCustomer);

export default router;
