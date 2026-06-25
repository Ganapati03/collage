import mongoose from 'mongoose';

const MockInterviewAttemptSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MockInterviewTemplate',
    required: true,
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed'],
    default: 'in-progress',
  },
  qna: [{
    question: String,
    answer: String,
  }],
  evaluation: {
    overallScore: Number,
    feedback: String,
    strengths: [String],
    weaknesses: [String]
  }
}, { timestamps: true });

export default mongoose.models.MockInterviewAttempt || mongoose.model('MockInterviewAttempt', MockInterviewAttemptSchema);
