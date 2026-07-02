import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const playlists = await db.playlist.findMany({
      include: { _count: { select: { mediaItems: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(playlists);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, description } = await req.json();
    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });
    const playlist = await db.playlist.create({
      data: { name, description: description || null },
    });
    return NextResponse.json(playlist, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}