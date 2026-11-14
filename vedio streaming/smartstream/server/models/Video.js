import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a video title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a video description'],
      trim: true
    },
    videoUrl: {
      type: String,
      required: [true, 'Please provide a video stream URL']
    },
    thumbnailUrl: {
      type: String,
      required: [true, 'Please provide a thumbnail image URL']
    },
    duration: {
      type: Number,
      default: 0 // In seconds
    },
    durationFormatted: {
      type: String,
      default: '00:00'
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Web Development',
        'Computer Science',
        'Data Science & AI',
        'Mobile Development',
        'Cybersecurity',
        'Cloud Computing',
        'UI/UX Design',
        'Software Engineering'
      ]
    },
    tags: {
      type: [String],
      default: []
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    instructor: {
      name: {
        type: String,
        default: 'Prof. Alex Morgan'
      },
      avatar: {
        type: String,
        default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
      },
      title: {
        type: String,
        default: 'Senior Computer Science Lecturer'
      }
    },
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    isFeatured: {
      type: Boolean,
      default: false
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// Text index for smart topic search
videoSchema.index({
  title: 'text',
  description: 'text',
  tags: 'text'
});

const Video = mongoose.model('Video', videoSchema);
export default Video;
