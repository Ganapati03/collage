import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import AlumniBlog from '@/models/AlumniBlog';
import User from '@/models/User';

export async function GET(req: Request) {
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
    
    const user = await User.findById(payload.userId);
    if (!user || user.role !== 'alumni') {
         return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const blogs = await AlumniBlog.find({ author: user._id }).sort({ createdAt: -1 });

    return NextResponse.json(blogs, { status: 200 });

  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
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
    
    const user = await User.findById(payload.userId);
    if (!user || user.role !== 'alumni') {
         return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, category, content } = body;

    if (!title || !category || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newBlog = await AlumniBlog.create({
      title,
      category,
      content,
      author: user._id
    });

    return NextResponse.json(newBlog, { status: 201 });

  } catch (error) {
    console.error('Error creating blog:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
