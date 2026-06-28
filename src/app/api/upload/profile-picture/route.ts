import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import fs from 'fs';

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get('image') as File;
        
        if (!file) {
            return NextResponse.json({ error: 'No file received.' }, { status: 400 });
        }
        
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Ensure upload directory exists
        const uploadDir = join(process.cwd(), 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        // Generate unique filename
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const ext = file.name.split('.').pop() || 'png';
        const filename = `profile-${uniqueSuffix}.${ext}`;
        const path = join(uploadDir, filename);
        
        await writeFile(path, buffer);
        
        return NextResponse.json({ success: true, url: `/uploads/${filename}` });
    } catch (e) {
        console.error('Error uploading file:', e);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
