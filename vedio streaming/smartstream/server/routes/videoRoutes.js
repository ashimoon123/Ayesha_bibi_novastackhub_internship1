import express from 'express';
import {
  getVideos,
  getVideoById,
  createVideo,
  toggleLikeVideo,
  getCategoryStats
} from '../controllers/videoController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/categories/stats', getCategoryStats);
router.get('/', getVideos);
router.get('/:id', optionalAuth, getVideoById);

router.post(
  '/',
  protect,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  createVideo
);

router.post('/:id/like', protect, toggleLikeVideo);

export default router;
