import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const playlistId = searchParams.get('playlistId') || '';
    const favoritesOnly = searchParams.get('favorites') === 'true';

    const where: Record<string, unknown> = {};
    if (search) where.title = { contains: search };
    if (type) where.type = type;
    if (playlistId) where.playlistId = playlistId;
    if (favoritesOnly) where.isFavorite = true;

    const items = await db.mediaItem.findMany({
      where,
      include: { playlist: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { title, url, type, thumbnailUrl, duration, channelName, playlistId } = await request.json();
    if (!title || !url) return NextResponse.json({ error: 'Title and URL required' }, { status: 400 });

    const item = await db.mediaItem.create({
      data: { title, url, type: type || 'video', thumbnailUrl, duration, channelName, playlistId: playlistId || null },
      include: { playlist: true },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}