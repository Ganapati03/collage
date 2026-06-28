import mongoose from 'mongoose';

const MentorshipRequestSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  alumni: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  topic: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending',
  },
  meetingDate: {
    type: String, // e.g. "Oct 24, 2024"
  },
  meetingTime: {
    type: String, // e.g. "5:00 PM - 5:30 PM"
  },
  meetingLink: {
    type: String,
  }
}, {
  timestamps: true,
});

const MentorshipRequest = mongoose.models.MentorshipRequest || mongoose.model('MentorshipRequest', MentorshipRequestSchema);

export default MentorshipRequest;
