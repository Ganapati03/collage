import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import AlumniProfile from '@/models/AlumniProfile';
import User from '@/models/User'; // Ensure User is registered

export async function GET() {
  try {
    await connectDB();
    
    const alumni = await AlumniProfile.find({})
      .populate({
        path: 'user',
        select: 'name email role',
      });
      
    // Transform data to match frontend requirements
    const formattedAlumni = alumni.map((profile) => ({
      id: profile._id,
      name: profile.user?.name || 'Unknown',
      role: profile.role,
      company: profile.company,
      graduationYear: profile.graduationYear,
      rating: profile.rating,
      reviews: profile.reviews,
      skills: profile.skills,
      image: profile.image,
      available: profile.available,
      userId: profile.user?._id,
    }));

    return NextResponse.json(formattedAlumni, { status: 200 });
  } catch (error) {
    console.error('Error fetching alumni profiles:', error);
    return NextResponse.json({ error: 'Failed to fetch alumni' }, { status: 500 });
  }
}
