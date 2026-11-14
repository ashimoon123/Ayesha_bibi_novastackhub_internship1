import Quiz from '../models/Quiz.js';
import QuizResult from '../models/QuizResult.js';
import Video from '../models/Video.js';

// @desc    Get quiz for a specific video
// @route   GET /api/quizzes/video/:videoId
// @access  Public (Optional Auth for latest user score)
export const getQuizByVideo = async (req, res, next) => {
  try {
    const { videoId } = req.params;

    const quiz = await Quiz.findOne({ video: videoId }).populate('video', 'title category');
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'No quiz available for this video yet'
      });
    }

    let previousAttempt = null;
    if (req.user) {
      previousAttempt = await QuizResult.findOne({
        user: req.user._id,
        quiz: quiz._id
      }).sort({ attemptedAt: -1 });
    }

    // Return quiz questions without giving away answers upfront unless already attempted
    const sanitizedQuestions = quiz.questions.map((q, idx) => ({
      index: idx,
      questionText: q.questionText,
      options: q.options
    }));

    res.status(200).json({
      success: true,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        passingScore: quiz.passingScore,
        totalQuestions: quiz.questions.length,
        questions: sanitizedQuestions
      },
      previousAttempt
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit answers for a quiz
// @route   POST /api/quizzes/:id/submit
// @access  Private
export const submitQuiz = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers } = req.body; // Array of selected option indices: [{ questionIndex: 0, selectedOption: 2 }, ...]

    const quiz = await Quiz.findById(id).populate('video', 'title category');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide answers to submit' });
    }

    let correctCount = 0;
    const userAnswers = [];
    const feedbackDetails = [];

    quiz.questions.forEach((question, idx) => {
      const studentAnswer = answers.find((a) => a.questionIndex === idx);
      const selected = studentAnswer !== undefined ? studentAnswer.selectedOption : -1;
      const isCorrect = selected === question.correctOptionIndex;

      if (isCorrect) {
        correctCount++;
      }

      userAnswers.push({
        questionIndex: idx,
        selectedOption: selected,
        isCorrect
      });

      feedbackDetails.push({
        questionIndex: idx,
        questionText: question.questionText,
        options: question.options,
        selectedOption: selected,
        correctOptionIndex: question.correctOptionIndex,
        isCorrect,
        explanation: question.explanation
      });
    });

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    const passed = score >= quiz.passingScore;

    const result = await QuizResult.create({
      user: req.user._id,
      quiz: quiz._id,
      video: quiz.video._id,
      score,
      totalQuestions: quiz.questions.length,
      correctAnswers: correctCount,
      userAnswers,
      passed,
      attemptedAt: new Date()
    });

    res.status(200).json({
      success: true,
      message: passed ? 'Congratulations! You passed the quiz.' : 'Quiz completed. Keep reviewing and try again!',
      result: {
        _id: result._id,
        score,
        totalQuestions: quiz.questions.length,
        correctAnswers: correctCount,
        passed,
        passingScore: quiz.passingScore,
        attemptedAt: result.attemptedAt
      },
      feedback: feedbackDetails
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's quiz attempt history
// @route   GET /api/quizzes/results/my
// @access  Private
export const getMyQuizResults = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ user: req.user._id })
      .populate('quiz', 'title passingScore')
      .populate('video', 'title thumbnailUrl category')
      .sort({ attemptedAt: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all available quizzes list for the quiz center
// @route   GET /api/quizzes
// @access  Public
export const getAllQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find()
      .populate('video', 'title thumbnailUrl category durationFormatted level')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes
    });
  } catch (error) {
    next(error);
  }
};
