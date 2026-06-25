import mongoose, { Schema, Document } from 'mongoose';

export interface ICheatIncident extends Document {
  sessionId: mongoose.Types.ObjectId;
  studentId: string;
  timestamp: Date;
  type: 'TAB_SWITCH' | 'NO_FACE' | 'MULTIPLE_FACES' | 'VOICE_DETECTED' | 'OFFLINE';
  description: string;
  snapshotUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CheatIncidentSchema = new Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProctoringSession', required: true, index: true },
  studentId: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now },
  type: { 
    type: String, 
    enum: ['TAB_SWITCH', 'NO_FACE', 'MULTIPLE_FACES', 'VOICE_DETECTED', 'OFFLINE'], 
    required: true 
  },
  description: { type: String, required: true },
  snapshotUrl: { type: String },
}, { timestamps: true });

const CheatIncident = mongoose.models.CheatIncident || mongoose.model<ICheatIncident>('CheatIncident', CheatIncidentSchema);

export default CheatIncident;
