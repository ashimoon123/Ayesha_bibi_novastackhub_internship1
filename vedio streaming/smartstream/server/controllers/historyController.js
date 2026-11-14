import WatchHistory from '../models/WatchHistory.js';
import Video from '../models/Video.js';

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '00:00';
  const sec = Math.floor(seconds);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// @desc    Update watch progress for a video
// @route   POST /api/history/progress
// @access  Private
export const updateProgress = async (req, res, next) => {
  try {
    const { videoId, position, duration } = req.body;

    if (!videoId) {
      return res.status(400).json({ success: false, message: 'Video ID is required' });
    }

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const currentPos = Math.max(0, Number(position) || 0);
    const totalDuration = Number(duration) || video.duration || 1;
    const watchPercentage = Math.min(100, Math.round((currentPos / totalDuration) * 100));
    const isCompleted = watchPercentage >= 90;

    let history = await WatchHistory.findOne({ user: req.user._id, video: videoId });

    if (history) {
      history.lastPosition = currentPos;
      history.lastPositionFormatted = formatTime(currentPos);
      history.duration = totalDuration;
      history.watchPercentage = Math.max(history.watchPercentage, watchPercentage);
      if (!history.isCompleted && isCompleted) {
        history.isCompleted = true;
        history.completedAt = new Date();
      }
      history.lastWatchedAt = new Date();
      await history.save();
    } else {
      history = await WatchHistory.create({
        user: req.user._id,
        video: videoId,
        lastPosition: currentPos,
        lastPositionFormatted: formatTime(currentPos),
        duration: totalDuration,
        watchPercentage,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
        lastWatchedAt: new Date()
      });
    }

    res.status(200).json({
      success: true,
      history: {
        videoId: history.video,
        lastPosition: history.lastPosition,
        lastPositionFormatted: history.lastPositionFormatted,
        watchPercentage: history.watchPercentage,
        isCompleted: history.isCompleted
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's continue-watching and history list
// @route   GET /api/history
// @access  Private
export const getWatchHistory = async (req, res, next) => {
  try {
    const { limit = 20, status } = req.query;
    let filter = { user: req.user._id };

    if (status === 'completed') {
      filter.isCompleted = true;
    } else if (status === 'in-progress') {
      filter.isCompleted = false;
      filter.lastPosition = { $gt: 5 };
    }

    const history = await WatchHistory.find(filter)
      .populate('video', 'title description thumbnailUrl duration durationFormatted category level instructor views')
      .sort({ lastWatchedAt: -1 })
      .limit(Number(limit));

    // Filter out if any video was deleted
    const validHistory = history.filter((h) => h.video !== null);

    res.status(200).json({
      success: true,
      count: validHistory.length,
      history: validHistory
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get comprehensive learning progress metrics for dashboard & analytics
// @route   GET /api/history/analytics
// @access  Private
export const getLearningAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const historyRecords = await WatchHistory.find({ user: userId }).populate('video', 'title category duration');

    const totalVideosTracked = historyRecords.length;
    const completedVideos = historyRecords.filter((h) => h.isCompleted);
    const inProgressVideos = historyRecords.filter((h) => !h.isCompleted && h.lastPosition > 5);

    // Calculate total seconds watched
    const totalSecondsWatched = historyRecords.reduce((acc, curr) => {
      // approximate seconds watched by lastPosition
      return acc + (curr.lastPosition || 0);
    }, 0);

    const totalHoursWatched = (totalSecondsWatched / 3600).toFixed(1);
    const overallCompletionRate = totalVideosTracked > 0
      ? Math.round((completedVideos.length / totalVideosTracked) * 100)
      : 0;

    // Category breakdown
    const categoryCounts = {};
    historyRecords.forEach((h) => {
      if (h.video && h.video.category) {
        categoryCounts[h.video.category] = (categoryCounts[h.video.category] || 0) + 1;
      }
    });

    const categoryBreakdown = Object.keys(categoryCounts).map((cat) => ({
      category: cat,
      count: categoryCounts[cat]
    }));

    res.status(200).json({
      success: true,
      analytics: {
        totalHoursWatched: Number(totalHoursWatched),
        totalSecondsWatched,
        totalVideosTracked,
        completedCount: completedVideos.length,
        inProgressCount: inProgressVideos.length,
        overallCompletionRate,
        categoryBreakdown,
        recentlyWatched: historyRecords.slice(0, 5)
      }
    });
  } catch (error) {
    next(error);
  }
};
