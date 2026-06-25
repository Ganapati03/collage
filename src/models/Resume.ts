import mongoose from 'mongoose';

const AnalysisResultSchema = new mongoose.Schema({
  atsScore: { type: Number, required: true },
  contentScore: { type: Number, required: true },
  formatScore: { type: Number, required: true },
  keywordScore: { type: Number, required: true },
  strengths: [{ type: String }],
  improvements: [{ type: String }],
  missingKeywords: [{ type: String }],
  summary: { type: String, required: true }
});

const ResumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  localFilePath: {
    type: String,
    required: true,
  },
  textHash: {
    type: String,
    required: false,
  },
  version: {
    type: Number,
    required: true,
    default: 1
  },
  analysis: {
    type: AnalysisResultSchema,
    required: true
  }
}, { timestamps: true });

export default mongoose.models.Resume || mongoose.model('Resume', ResumeSchema);
