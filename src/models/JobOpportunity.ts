import mongoose from 'mongoose';

const JobOpportunitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  company: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  type: {
    type: String, // 'full-time', 'internship', 'contract'
    required: true,
  },
  link: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

const JobOpportunity = mongoose.models.JobOpportunity || mongoose.model('JobOpportunity', JobOpportunitySchema);

export default JobOpportunity;
