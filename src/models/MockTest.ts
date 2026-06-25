import mongoose, { Schema, Document } from 'mongoose';

export interface IMockTestQuestion {
  type: 'mcq' | 'coding';
  questionText: string;
  options?: string[];
  correctOption?: number;
  sampleInput?: string;
  sampleOutput?: string;
  topic: string;
}

export interface IMockTest extends Document {
  title: string;
  description: string;
  duration: number; // in minutes
  company?: string;
  questions: IMockTestQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

const MockTestQuestionSchema = new Schema({
  type: { type: String, enum: ['mcq', 'coding'], default: 'mcq' },
  questionText: { type: String, required: true },
  options: { type: [String] },
  correctOption: { type: Number },
  sampleInput: { type: String },
  sampleOutput: { type: String },
  topic: { type: String, required: true },
});

const MockTestSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  company: { type: String },
  questions: [MockTestQuestionSchema],
}, { timestamps: true });

// Avoid multiple compilations in Next.js development
const MockTest = mongoose.models.MockTest || mongoose.model<IMockTest>('MockTest', MockTestSchema);

export default MockTest;
