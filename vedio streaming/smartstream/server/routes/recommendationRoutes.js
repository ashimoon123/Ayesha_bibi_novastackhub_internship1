import express from 'express';
import {
  getRecommendations,
  getRelatedVideos
} from '../controllers/recommendationController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getRecommendations);
router.get('/related/:videoId', getRelatedVideos);

export default router;
