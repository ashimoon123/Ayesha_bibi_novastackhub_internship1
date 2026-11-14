import Video from '../models/Video.js';
import WatchHistory from '../models/WatchHistory.js';
import Note from '../models/Note.js';

// Helper to format seconds to mm:ss or hh:mm:ss
const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '00:00';
  const sec = Math.floor(seconds);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// @desc    Get all videos with search, category filter, level filter, sort
// @route   GET /api/videos
// @access  Public
export const getVideos = async (req, res, next) => {
  try {
    const { q, category, level, sort, limit = 50, page = 1 } = req.query;

    let filter = {};

    // Smart Topic & Keyword Search
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { tags: regex },
        { category: regex }
      ];
    }

    // Category filter
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Level filter
    if (level && level !== 'All') {
      filter.level = level;
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // newest default
    if (sort === 'popular') {
      sortOption = { views: -1, likes: -1 };
    } else if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'duration') {
      sortOption = { duration: -1 };
    }

    const total = await Video.countDocuments(filter);
    const videos = await Video.find(filter)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: videos.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      videos
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single video by ID
// @route   GET /api/videos/:id
// @access  Public (Optional auth for watch position and like status)
export const getVideoById = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    // Increment view count
    video.views += 1;
    await video.save();

    let userProgress = null;
    let isLiked = false;
    let userNotesCount = 0;

    if (req.user) {
      // Find watch progress
      const history = await WatchHistory.findOne({ user: req.user._id, video: video._id });
      if (history) {
        userProgress = {
          lastPosition: history.lastPosition,
          lastPositionFormatted: history.lastPositionFormatted,
          watchPercentage: history.watchPercentage,
          isCompleted: history.isCompleted
        };
      }

      // Check like status
      isLiked = video.likedBy && video.likedBy.includes(req.user._id);

      // Count notes created by user for this video
      userNotesCount = await Note.countDocuments({ user: req.user._id, video: video._id });
    }

    res.status(200).json({
      success: true,
      video,
      userProgress,
      isLiked,
      userNotesCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create / Upload new educational video
// @route   POST /api/videos
// @access  Private
export const createVideo = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      level,
      tags,
      videoUrl: inputVideoUrl,
      thumbnailUrl: inputThumbnailUrl,
      duration,
      instructorName,
      instructorTitle
    } = req.body;

    let videoUrl = inputVideoUrl;
    let thumbnailUrl = inputThumbnailUrl;

    // Check if uploaded files exist
    if (req.files) {
      if (req.files.video && req.files.video[0]) {
        videoUrl = `/uploads/${req.files.video[0].filename}`;
      }
      if (req.files.thumbnail && req.files.thumbnail[0]) {
        thumbnailUrl = `/uploads/${req.files.thumbnail[0].filename}`;
      }
    }

    if (!title || !description || !videoUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and video URL or file'
      });
    }

    // Parse tags if string
    let parsedTags = [];
    if (typeof tags === 'string') {
      parsedTags = tags.split(',').map((t) => t.trim()).filter(Boolean);
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }

    const numDuration = Number(duration) || 600; // default 10 mins if not provided

    const video = await Video.create({
      title: title.trim(),
      description: description.trim(),
      videoUrl,
      thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
      duration: numDuration,
      durationFormatted: formatTime(numDuration),
      category: category || 'Computer Science',
      level: level || 'Beginner',
      tags: parsedTags,
      instructor: {
        name: instructorName || req.user?.name || 'Academic Faculty',
        avatar: req.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        title: instructorTitle || 'SmartStream Course Educator'
      },
      uploadedBy: req.user?._id
    });

    res.status(201).json({
      success: true,
      message: 'Educational video published successfully',
      video
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle like video
// @route   POST /api/videos/:id/like
// @access  Private
export const toggleLikeVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const userId = req.user._id;
    const index = video.likedBy.indexOf(userId);

    if (index === -1) {
      // Like
      video.likedBy.push(userId);
      video.likes = video.likedBy.length;
      await video.save();
      return res.status(200).json({ success: true, isLiked: true, likes: video.likes });
    } else {
      // Unlike
      video.likedBy.splice(index, 1);
      video.likes = video.likedBy.length;
      await video.save();
      return res.status(200).json({ success: true, isLiked: false, likes: video.likes });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get category summary counts
// @route   GET /api/videos/categories/stats
// @access  Public
export const getCategoryStats = async (req, res, next) => {
  try {
    const stats = await Video.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalViews: { $sum: '$views' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    next(error);
  }
};
