import mongoose from 'mongoose';

const AlumniBlogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  category: {
    type: String, // 'interview', 'career', 'tech', 'other'
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

const AlumniBlog = mongoose.models.AlumniBlog || mongoose.model('AlumniBlog', AlumniBlogSchema);

export default AlumniBlog;
