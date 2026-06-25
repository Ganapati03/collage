import mongoose from 'mongoose';

export interface IInterviewResult {
  _id?: string;
  studentId: string;
  attemptId: string;
  overallScore: number;
  communicationScore: number;
  knowledgeScore: number;
  expressionScore: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  transcript: string;
  duration: number; // in seconds
  createdAt?: Date;
  updatedAt?: Date;
}

const InterviewResultSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    index: true,
  },
  attemptId: {
    type: String,
    required: [true, 'Attempt ID is required'],
    unique: true,
  },
  overallScore: { type: Number, required: true },
  communicationScore: { type: Number, required: true },
  knowledgeScore: { type: Number, required: true },
  expressionScore: { type: Number, required: true },
  feedback: { type: String, required: true },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  transcript: { type: String, required: true },
  duration: { type: Number, default: 0 },
}, {
  timestamps: true,
});

const InterviewResult = mongoose.models.InterviewResult || mongoose.model('InterviewResult', InterviewResultSchema);

export default InterviewResult;
