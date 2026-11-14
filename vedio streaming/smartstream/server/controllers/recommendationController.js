import Video from '../models/Video.js';
import WatchHistory from '../models/WatchHistory.js';
import User from '../models/User.js';

// @desc    Get personalized recommendations for logged-in user
// @route   GET /api/recommendations
// @access  Public (personalized if token provided)
export const getRecommendations = async (req, res, next) => {
  try {
    let recommendedVideos = [];
    let reason = 'Popular Across All Courses';

    if (req.user) {
      // 1. Get user's watch history
      const history = await WatchHistory.find({ user: req.user._id }).populate('video');
      const watchedVideoIds = history.map((h) => h.video?._id?.toString()).filter(Boolean);

      // Collect categories student interacted with
      const categoryCounts = {};
      history.forEach((h) => {
        if (h.video && h.video.category) {
          categoryCounts[h.video.category] = (categoryCounts[h.video.category] || 0) + 1;
        }
      });

      const topCategories = Object.keys(categoryCounts).sort(
        (a, b) => categoryCounts[b] - categoryCounts[a]
      );

      // 2. Also check learning goals from user profile
      const user = await User.findById(req.user._id);
      const goals = user?.learningGoals || [];

      let queryConditions = [];

      if (topCategories.length > 0) {
        queryConditions.push({ category: { $in: topCategories } });
      }

      if (goals.length > 0) {
        const goalRegex = goals.map((g) => new RegExp(g, 'i'));
        queryConditions.push({
          $or: [
            { category: { $in: goalRegex } },
            { tags: { $in: goalRegex } },
            { title: { $in: goalRegex } }
          ]
        });
      }

      if (queryConditions.length > 0) {
        recommendedVideos = await Video.find({
          _id: { $nin: watchedVideoIds },
          $or: queryConditions
        })
          .sort({ views: -1, likes: -1 })
          .limit(8);

        reason = 'Tailored to your learning interests and watch history';
      }

      // If recommendations are fewer than 6, fill with top rated videos
      if (recommendedVideos.length < 6) {
        const existingIds = [...watchedVideoIds, ...recommendedVideos.map((v) => v._id.toString())];
        const additional = await Video.find({
          _id: { $nin: existingIds }
        })
          .sort({ views: -1, likes: -1 })
          .limit(8 - recommendedVideos.length);

        recommendedVideos = [...recommendedVideos, ...additional];
      }
    } else {
      // Public / guest recommendations: top viewed and featured
      recommendedVideos = await Video.find()
        .sort({ views: -1, likes: -1 })
        .limit(8);
      reason = 'Trending university lectures & top rated modules';
    }

    res.status(200).json({
      success: true,
      reason,
      count: recommendedVideos.length,
      recommendations: recommendedVideos
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get related videos for a given video
// @route   GET /api/recommendations/related/:videoId
// @access  Public
export const getRelatedVideos = async (req, res, next) => {
  try {
    const { videoId } = req.params;

    const currentVideo = await Video.findById(videoId);
    if (!currentVideo) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    // Match by category or shared tags, exclude current video
    const related = await Video.find({
      _id: { $ne: currentVideo._id },
      $or: [
        { category: currentVideo.category },
        { tags: { $in: currentVideo.tags || [] } }
      ]
    })
      .sort({ views: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      count: related.length,
      related
    });
  } catch (error) {
    next(error);
  }
};
