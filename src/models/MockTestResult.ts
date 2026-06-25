import mongoose, { Schema, Document } from 'mongoose';

export interface IMockTestResult extends Document {
  userId: mongoose.Types.ObjectId;
  mockTestId: mongoose.Types.ObjectId;
  score: number;
  totalQuestions: number;
  timeTaken: number; // in seconds
  answers: any; // Can be a Map or Mixed array to store raw submitted answers
  completedAt: Date;
}

const MockTestResultSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  mockTestId: { type: Schema.Types.ObjectId, ref: 'MockTest', required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  timeTaken: { type: Number, required: true },
  answers: { type: Schema.Types.Mixed },
  completedAt: { type: Date, default: Date.now },
});

// Avoid multiple compilations in Next.js development
const MockTestResult = mongoose.models.MockTestResult || mongoose.model<IMockTestResult>('MockTestResult', MockTestResultSchema);

export default MockTestResult;
