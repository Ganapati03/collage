import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MockTest from '@/models/MockTest';

const dummyTests = [
  {
    title: "TCS NQT Complete Mock Test",
    description: "A comprehensive mock test modeled after the official TCS National Qualifier Test pattern.",
    duration: 60,
    company: "TCS",
    questions: [
      {
        questionText: "If the cost price is 25% of selling price. Then what is the profit percentage?",
        options: ["150%", "200%", "300%", "400%"],
        correctOption: 2,
        topic: "Quantitative",
      },
      {
        questionText: "A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?",
        options: ["120 metres", "180 metres", "324 metres", "150 metres"],
        correctOption: 3,
        topic: "Quantitative",
      },
      {
        questionText: "Find the missing number in the series: 3, 7, 15, 31, 63, ?",
        options: ["92", "115", "127", "131"],
        correctOption: 2,
        topic: "Logical",
      },
      {
        questionText: "Choose the word which is most nearly opposite in meaning to the word 'VILIFY'.",
        options: ["Defame", "Commend", "Ignore", "Abuse"],
        correctOption: 1,
        topic: "Verbal",
      }
    ]
  },
  {
    title: "Infosys Pseudo Code Evaluation",
    description: "Test your logic building and pseudo-code tracing skills.",
    duration: 30,
    company: "Infosys",
    questions: [
      {
        questionText: "What will be the output of the following pseudo code?\nInteger a = 5, b = 7\nif(a + 2 == b)\n  print(\"Equal\")\nelse\n  print(\"Not Equal\")",
        options: ["Equal", "Not Equal", "Error", "None of the above"],
        correctOption: 0,
        topic: "Technical",
      },
      {
        questionText: "Which data structure uses LIFO (Last In First Out)?",
        options: ["Queue", "Stack", "Tree", "Graph"],
        correctOption: 1,
        topic: "Technical",
      }
    ]
  }
];

export async function GET() {
  try {
    await connectDB();
    
    // Clear existing mock tests
    await MockTest.deleteMany({});
    
    // Insert dummy tests
    await MockTest.insertMany(dummyTests);

    return NextResponse.json({ success: true, message: 'Mock Tests seeded successfully!' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
