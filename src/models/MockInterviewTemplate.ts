import mongoose from 'mongoose';

const MockInterviewTemplateSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  domains: [{
    type: String,
  }],
  duration: {
    type: Number,
    required: true,
    default: 30, // in minutes
  },
  questionsCount: {
    type: Number,
    required: true,
    default: 10,
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }
}, { timestamps: true });

export default mongoose.models.MockInterviewTemplate || mongoose.model('MockInterviewTemplate', MockInterviewTemplateSchema);
