import mongoose from 'mongoose';

const codingSubmissionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CodingQuestion',
    required: true
  },
  language: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compile Error', 'Error']
  },
  passedTestCases: {
    type: Number,
    required: true,
    default: 0
  },
  totalTestCases: {
    type: Number,
    required: true,
    default: 0
  },
  executionTime: {
    type: Number, // Optional average/max execution time across test cases
  },
  memoryUsed: {
    type: Number, // Optional average/max memory used
  },
  errorDetails: {
    type: String // Optional trace for compile/runtime errors
  }
}, { timestamps: true });

if (mongoose.models.CodingSubmission) {
  delete mongoose.models.CodingSubmission;
}

const CodingSubmission = mongoose.model('CodingSubmission', codingSubmissionSchema);

export default CodingSubmission;
