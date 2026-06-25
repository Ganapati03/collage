import mongoose from 'mongoose';

export interface IAptitudeResult {
  _id?: string;
  studentId: string;
  topic: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: {
    questionId: string;
    selectedOption: number;
    isCorrect: boolean;
  }[];
  createdAt?: Date;
  updatedAt?: Date;
}

const AptitudeResultSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    index: true,
  },
  topic: {
    type: String,
    required: [true, 'Topic is required'],
    enum: ['Quantitative', 'Logical', 'Verbal', 'Programming'],
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: 0,
  },
  totalQuestions: {
    type: Number,
    required: [true, 'Total questions count is required'],
    min: 1,
  },
  percentage: {
    type: Number,
    required: [true, 'Percentage is required'],
    min: 0,
    max: 100,
  },
  answers: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AptitudeQuestion',
      required: true,
    },
    selectedOption: {
      type: Number,
      required: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    }
  }],
}, {
  timestamps: true,
});

const AptitudeResult = mongoose.models.AptitudeResult || mongoose.model('AptitudeResult', AptitudeResultSchema);

export default AptitudeResult;
