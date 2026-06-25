import mongoose, { Schema, Document } from 'mongoose';

export interface IProctoringSession extends Document {
  studentId: string;
  examId: string;
  examType: string;
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'completed' | 'terminated';
  warningCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProctoringSessionSchema = new Schema({
  studentId: { type: String, required: true, index: true },
  examId: { type: String, required: true, index: true },
  examType: { type: String, required: true, default: 'MockTest' },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  status: { type: String, enum: ['active', 'completed', 'terminated'], default: 'active' },
  warningCount: { type: Number, default: 0 },
}, { timestamps: true });

const ProctoringSession = mongoose.models.ProctoringSession || mongoose.model<IProctoringSession>('ProctoringSession', ProctoringSessionSchema);

export default ProctoringSession;
