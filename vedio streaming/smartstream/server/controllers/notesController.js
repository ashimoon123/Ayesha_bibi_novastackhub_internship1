import Note from '../models/Note.js';
import Video from '../models/Video.js';

// Helper for formatting time
const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '00:00';
  const sec = Math.floor(seconds);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// @desc    Get notes for a specific video or all notes by user
// @route   GET /api/notes
// @access  Private
export const getNotes = async (req, res, next) => {
  try {
    const { videoId, q, tag } = req.query;
    let filter = { user: req.user._id };

    if (videoId) {
      filter.video = videoId;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { title: regex },
        { content: regex },
        { tags: regex }
      ];
    }

    if (tag) {
      filter.tags = tag;
    }

    const notes = await Note.find(filter)
      .populate('video', 'title thumbnailUrl duration category level')
      .sort({ isPinned: -1, timestamp: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new smart timestamp note
// @route   POST /api/notes
// @access  Private
export const createNote = async (req, res, next) => {
  try {
    const { videoId, timestamp, title, content, tags, isPinned } = req.body;

    if (!videoId || timestamp === undefined || !content) {
      return res.status(400).json({
        success: false,
        message: 'Video ID, timestamp, and note content are required'
      });
    }

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const numTimestamp = Math.max(0, Number(timestamp));
    const timestampFormatted = formatTime(numTimestamp);

    const note = await Note.create({
      user: req.user._id,
      video: videoId,
      timestamp: numTimestamp,
      timestampFormatted,
      title: title?.trim() || `Note at ${timestampFormatted}`,
      content: content.trim(),
      tags: Array.isArray(tags) ? tags : [],
      isPinned: Boolean(isPinned)
    });

    const populatedNote = await Note.findById(note._id).populate('video', 'title thumbnailUrl duration category');

    res.status(201).json({
      success: true,
      message: 'Timestamp note saved successfully',
      note: populatedNote
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing note
// @route   PUT /api/notes/:id
// @access  Private
export const updateNote = async (req, res, next) => {
  try {
    const { title, content, timestamp, tags, isPinned } = req.body;

    let note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Check ownership
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this note' });
    }

    if (title !== undefined) note.title = title.trim();
    if (content !== undefined) note.content = content.trim();
    if (timestamp !== undefined) {
      note.timestamp = Number(timestamp);
      note.timestampFormatted = formatTime(Number(timestamp));
    }
    if (Array.isArray(tags)) note.tags = tags;
    if (isPinned !== undefined) note.isPinned = Boolean(isPinned);

    await note.save();
    const updatedNote = await Note.findById(note._id).populate('video', 'title thumbnailUrl duration category');

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      note: updatedNote
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
export const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this note' });
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      id: req.params.id
    });
  } catch (error) {
    next(error);
  }
};
