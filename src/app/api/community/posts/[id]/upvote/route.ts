import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import CommunityPost from '@/models/CommunityPost';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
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
    const { id } = await params;
    
    const post = await CommunityPost.findById(id);
    if (!post) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Toggle upvote
    const userId = payload.userId as string;
    const upvoteIndex = post.upvotes.indexOf(userId);
    
    if (upvoteIndex > -1) {
        // Remove upvote
        post.upvotes.splice(upvoteIndex, 1);
    } else {
        // Add upvote
        post.upvotes.push(userId);
    }

    await post.save();

    return NextResponse.json({ upvotes: post.upvotes.length }, { status: 200 });
  } catch (error) {
    console.error('Error toggling upvote:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
