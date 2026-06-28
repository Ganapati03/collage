import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import CommunityPost from '@/models/CommunityPost';
import User from '@/models/User';

export async function GET(req: Request) {
  try {
    await connectDB();
    
    // Parse query params for channel filtering if needed
    const url = new URL(req.url);
    const channel = url.searchParams.get('channel');
    
    let query = {};
    if (channel && channel !== 'all') {
        query = { channel };
    }

    const posts = await CommunityPost.find(query)
      .populate({
        path: 'author',
        select: 'name role',
      })
      .sort({ createdAt: -1 });

    // Fetch profiles for all authors to get their images
    const userIds = posts.map(post => post.author?._id).filter(id => id);
    const AlumniProfile = (await import('@/models/AlumniProfile')).default;
    const alumniProfiles = await AlumniProfile.find({ user: { $in: userIds } });

    const StudentProfile = (await import('@/models/StudentProfile')).default;
    const studentProfiles = await StudentProfile.find({ user: { $in: userIds } });

    const getAuthorImage = (userId: any) => {
        const alumni = alumniProfiles.find(p => p.user.toString() === userId.toString());
        if (alumni?.image) return alumni.image;
        const student = studentProfiles.find(p => p.user.toString() === userId.toString());
        if (student?.image) return student.image;
        return undefined; // Will fallback to initials in UI
    };

    const formattedPosts = posts.map(post => ({
        id: post._id,
        channel: post.channel,
        title: post.title,
        content: post.content,
        timestamp: post.createdAt,
        upvotes: post.upvotes.length,
        comments: post.comments.length,
        author: {
            id: post.author?._id,
            name: post.author?.name || 'Unknown',
            role: post.author?.role,
            isAlumni: post.author?.role === 'alumni',
            verified: true, // Mock verified for now
            image: getAuthorImage(post.author?._id),
        }
    }));

    return NextResponse.json(formattedPosts, { status: 200 });
  } catch (error) {
    console.error('Error fetching community posts:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await decrypt(sessionCookie);
    if (!payload || !payload.userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    
    const body = await req.json();
    const { channel, title, content } = body;

    if (!channel || !title || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newPost = await CommunityPost.create({
      author: payload.userId,
      channel,
      title,
      content,
      upvotes: [],
      comments: []
    });

    return NextResponse.json(newPost, { status: 201 });
  } catch (error) {
    console.error('Error creating community post:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
