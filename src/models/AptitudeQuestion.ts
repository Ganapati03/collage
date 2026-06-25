import mongoose from 'mongoose';

export interface IAptitudeQuestion {
  _id?: string;
  title: string;
  topic: 'Quantitative' | 'Logical' | 'Verbal' | 'Programming';
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  createdAt?: Date;
  updatedAt?: Date;
}

const AptitudeQuestionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Question title is required'],
    trim: true,
  },
  topic: {
    type: String,
    required: [true, 'Topic is required'],
    enum: ['Quantitative', 'Logical', 'Verbal', 'Programming'],
  },
  options: {
    type: [String],
    required: [true, 'Options are required'],
    validate: [
      (val: string[]) => val.length === 4,
      'Exactly 4 options are required'
    ],
  },
  correctOptionIndex: {
    type: Number,
    required: [true, 'Correct option index is required'],
    min: 0,
    max: 3,
  },
  explanation: {
    type: String,
    trim: true,
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty is required'],
    enum: ['Easy', 'Medium', 'Hard'],
  }
}, {
  timestamps: true,
});

// Prevent Mongoose from recompiling the model upon hot reload in dev
const AptitudeQuestion = mongoose.models.AptitudeQuestion || mongoose.model('AptitudeQuestion', AptitudeQuestionSchema);

export default AptitudeQuestion;
