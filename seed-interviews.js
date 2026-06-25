const mongoose = require('mongoose');

// Temporary Mongoose Models for Seeding
const MockInterviewTemplateSchema = new mongoose.Schema({
  title: String,
  description: String,
  domains: [String],
  duration: Number,
  questionsCount: Number
});
const MockInterviewTemplate = mongoose.models.MockInterviewTemplate || mongoose.model('MockInterviewTemplate', MockInterviewTemplateSchema);

async function seed() {
  await mongoose.connect('mongodb://localhost:27017/placement_db');
  
  await MockInterviewTemplate.deleteMany({});
  
  const templates = [
    {
      title: 'Frontend Developer Mock Interview',
      description: 'Practice React, JavaScript, and CSS fundamentals with our AI interviewer.',
      domains: ['Frontend', 'React', 'JavaScript', 'CSS'],
      duration: 30,
      questionsCount: 10
    },
    {
      title: 'Backend Node.js Interview',
      description: 'Test your knowledge on Node.js, Express, databases, and system design.',
      domains: ['Backend', 'Node.js', 'System Design', 'MongoDB'],
      duration: 45,
      questionsCount: 15
    },
    {
      title: 'HR & Behavioral Interview',
      description: 'Practice standard HR questions, situational judgment, and the STAR method.',
      domains: ['Behavioral', 'HR', 'Teamwork', 'Conflict Resolution'],
      duration: 20,
      questionsCount: 5
    }
  ];

  await MockInterviewTemplate.insertMany(templates);
  console.log('Seeded Mock Interview Templates successfully!');
  mongoose.connection.close();
}

seed();
