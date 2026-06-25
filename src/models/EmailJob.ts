import mongoose from 'mongoose';

const EmailJobSchema = new mongoose.Schema({
  recipientEmail: { type: String, required: true },
  recipientName: { type: String, required: true },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['PENDING', 'SENT', 'FAILED'], 
    default: 'PENDING' 
  },
  batchId: { type: String, required: true },
  error: { type: String }
}, { timestamps: true });

// Ensure indices for faster querying of pending jobs
EmailJobSchema.index({ status: 1, batchId: 1 });

export default mongoose.models.EmailJob || mongoose.model('EmailJob', EmailJobSchema);
