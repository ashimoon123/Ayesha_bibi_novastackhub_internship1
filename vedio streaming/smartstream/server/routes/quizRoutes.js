import express from 'express';
import {
  getQuizByVideo,
  submitQuiz,
  getMyQuizResults,
  getAllQuizzes
} from '../controllers/quizController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllQuizzes);
router.get('/video/:videoId', optionalAuth, getQuizByVideo);
router.post('/:id/submit', protect, submitQuiz);
router.get('/results/my', protect, getMyQuizResults);

export default router;
