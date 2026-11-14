import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
    trim: true
  },
  options: {
    type: [String],
    validate: [val => val.length >= 2, 'A question must have at least 2 options']
  },
  correctOptionIndex: {
    type: Number,
    required: true,
    min: 0
  },
  explanation: {
    type: String,
    default: ''
  }
});

const quizSchema = new mongoose.Schema(
  {
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      required: true,
      unique: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: 'Test your understanding of the concepts covered in this lecture.'
    },
    passingScore: {
      type: Number,
      default: 70 // 70%
    },
    questions: [questionSchema]
  },
  {
    timestamps: true
  }
);

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
