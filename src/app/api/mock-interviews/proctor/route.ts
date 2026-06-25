import { NextResponse } from 'next/server';

export async function POST() {
    // In a real system, you would log the attemptId and action into a CheatIncident table
    return NextResponse.json({ success: true }, { status: 200 });
}
