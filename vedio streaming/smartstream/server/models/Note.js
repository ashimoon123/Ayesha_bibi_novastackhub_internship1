import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      required: true
    },
    timestamp: {
      type: Number,
      required: [true, 'Timestamp is required'],
      min: 0
    },
    timestampFormatted: {
      type: String,
      required: true,
      default: '00:00'
    },
    title: {
      type: String,
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
      default: 'Smart Video Note'
    },
    content: {
      type: String,
      required: [true, 'Note content cannot be empty'],
      trim: true
    },
    tags: {
      type: [String],
      default: []
    },
    isPinned: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

noteSchema.index({ user: 1, video: 1 });

const Note = mongoose.model('Note', noteSchema);
export default Note;
