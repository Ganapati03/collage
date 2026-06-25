import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import AptitudeQuestion from '@/models/AptitudeQuestion';

export async function GET() {
  try {
    await connectDB();
    
    // Aggregate to get count of questions per topic
    const stats = await AptitudeQuestion.aggregate([
      {
        $group: {
          _id: '$topic',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format into a friendly key-value object { 'Quantitative': 15, 'Logical': 20 }
    const counts = stats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
    }, {});

    return NextResponse.json(counts, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch aptitude stats' }, { status: 500 });
  }
}
