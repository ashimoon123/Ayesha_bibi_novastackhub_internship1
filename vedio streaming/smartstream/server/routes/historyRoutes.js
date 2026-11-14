import express from 'express';
import {
  updateProgress,
  getWatchHistory,
  getLearningAnalytics
} from '../controllers/historyController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/progress', updateProgress);
router.get('/', getWatchHistory);
router.get('/analytics', getLearningAnalytics);

export default router;
