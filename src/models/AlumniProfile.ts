import mongoose from 'mongoose';

const AlumniProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  company: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  graduationYear: {
    type: String,
    required: true,
  },
  department: {
    type: String,
  },
  bio: {
    type: String,
  },
  phone: {
    type: String,
  },
  yearsOfExperience: {
    type: String,
  },
  githubLink: {
    type: String,
  },
  linkedinLink: {
    type: String,
  },
  skills: {
    type: [String],
    default: [],
  },
  available: {
    type: Boolean,
    default: true,
  },
  rating: {
    type: Number,
    default: 0,
  },
  reviews: {
    type: Number,
    default: 0,
  },
  image: {
    type: String,
    default: 'https://i.pravatar.cc/150', // Default image
  }
}, {
  timestamps: true,
});

const AlumniProfile = mongoose.models.AlumniProfile || mongoose.model('AlumniProfile', AlumniProfileSchema);

export default AlumniProfile;
