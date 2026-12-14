import { Router } from 'express';
import { getDashboardSummary, getAlerts } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/summary', getDashboardSummary);
router.get('/alerts', getAlerts);

export default router;
