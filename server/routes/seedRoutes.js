import { Router } from 'express';
import { loadSampleData } from '../controllers/seedController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/sample', protect, loadSampleData);

export default router;
