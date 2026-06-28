import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  input: { type: String, required: true },
  output: { type: String, required: true }
});

const codingQuestionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  difficulty: { 
    type: String, 
    required: true,
    enum: ['Easy', 'Medium', 'Hard'] 
  },
  topics: [{ type: String }],
  acceptance: { type: String, default: '0%' },
  description: { type: String, required: true },
  inputFormat: { type: String },
  outputFormat: { type: String },
  constraints: { type: String },
  sampleInput: { type: String },
  sampleOutput: { type: String },
  testCases: [testCaseSchema],
  hiddenTestCases: [testCaseSchema],
  executionMode: {
    type: String,
    enum: ['STDIN', 'FUNCTION'],
    default: 'STDIN'
  },
  metadata: {
    functionName: { type: String },
    parameters: [{
      name: { type: String },
      type: { type: String }
    }],
    returnType: { type: String },
    problemType: { type: String }
  }
}, { timestamps: true });

if (mongoose.models.CodingQuestion) {
  delete mongoose.models.CodingQuestion;
}

const CodingQuestion = mongoose.model('CodingQuestion', codingQuestionSchema);

export default CodingQuestion;
