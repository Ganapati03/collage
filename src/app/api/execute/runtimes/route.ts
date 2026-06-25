import { NextResponse } from 'next/server';

const PISTON_API_URL = 'http://127.0.0.1:2000/api/v2/runtimes';

export async function GET() {
    try {
        const response = await fetch(PISTON_API_URL);
        if (!response.ok) {
            throw new Error(`Piston API returned ${response.status}`);
        }
        
        const runtimes = await response.json();
        return NextResponse.json({ runtimes });
    } catch (error: any) {
        console.error('Error fetching runtimes:', error);
        return NextResponse.json(
            { error: 'Failed to fetch available runtimes', details: error.message },
            { status: 500 }
        );
    }
}
