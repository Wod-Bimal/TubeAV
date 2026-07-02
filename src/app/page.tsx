'use client';
import { useEffect, useCallback, useState } from 'react';
import { useAppStore, type MediaItem, type Playlist } from '@/store/app-store';
import Header, { isYT, getThumb } from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import AddMediaDialog from '@/components/AddMediaDialog';
import MediaCard from '@/components/MediaCard';
import PlayerPanel from '@/components/PlayerPanel';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

export default function Home() {
  const s = useAppStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [mRes, pRes] = await Promise.all([fetch('/api/media'), fetch('/api/playlists')]);
      const media: MediaItem[] = await mRes.json();
      const playlists: Playlist[] = await pRes.json();
      s.set({ mediaItems: media, playlists });
    } catch { toast({ title: 'Failed to load data' }); }
    finally { setLoading(false); }
  }, [s.set, toast]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Filter logic
  const items = (() => {
    let list = s.mediaItems;
    if (s.viewMode === 'favorites') list = list.filter(m => m.isFavorite);
    if (s.viewMode === 'playlist' && s.selectedPlaylistId) list = list.filter(m => m.playlistId === s.selectedPlaylistId);
    if (s.filterType !== 'all') list = list.filter(m => m.type === s.filterType);
    if (s.searchQuery) {
      const q = s.searchQuery.toLowerCase();
      list = list.filter(m => m.title.toLowerCase().includes(q) || (m.channelName || '').toLowerCase().includes(q));
    }
    return list;
  })();

  const currentPlaylist = s.selectedPlaylistId ? s.playlists.find(p => p.id === s.selectedPlaylistId) : null;

  // Actions
  const addMedia = async (data: Record<string, unknown>) => {
    const res = await fetch('/api/media', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (res.ok) {
      const item = await res.json();
      s.set({ mediaItems: [item, ...s.mediaItems] });
      toast({ title: 'Added to library!' });
      loadAll();
    } else { toast({ title: 'Failed to add', variant: 'destructive' }); }
  };

  const toggleFav = async (id: string, current: boolean) => {
    await fetch(`/api/media/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isFavorite: !current }) });
    s.set({ mediaItems: s.mediaItems.map(m => m.id === id ? { ...m, isFavorite: !current } : m) });
    if (s.selectedMediaItem?.id === id) s.set({ selectedMediaItem: { ...s.selectedMediaItem, isFavorite: !current } });
  };

  const deleteMedia = async (id: string) => {
    await fetch(`/api/media/${id}`, { method: 'DELETE' });
    s.set({ mediaItems: s.mediaItems.filter(m => m.id !== id), selectedMediaItem: s.selectedMediaItem?.id === id ? null : s.selectedMediaItem, viewMode: s.selectedMediaItem?.id === id ? 'home' : s.viewMode });
    toast({ title: 'Deleted' });
  };

  const moveMedia = async (id: string, pid: string | null) => {
    await fetch(`/api/media/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playlistId: pid }) });
    loadAll();
  };

  const createPlaylist = async (name: string) => {
    const res = await fetch('/api/playlists', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
    if (res.ok) {
      const p = await res.json();
      s.set({ playlists: [p, ...s.playlists] });
      toast({ title: 'Playlist created!' });
    }
  };

  const deletePlaylist = async (id: string) => {
    await fetch(`/api/playlists/${id}`, { method: 'DELETE' });
    s.set({ playlists: s.playlists.filter(p => p.id !== id), selectedPlaylistId: s.selectedPlaylistId === id ? null : s.selectedPlaylistId, viewMode: s.selectedPlaylistId === id ? 'home' : s.viewMode });
    loadAll();
    toast({ title: 'Playlist deleted' });
  };

  // Page title
  const pageTitle = s.viewMode === 'favorites' ? 'Favorites' : s.viewMode === 'playlist' && currentPlaylist ? currentPlaylist.name : 'Your Library';

  return (
    <div className={`min-h-screen flex flex-col ${s.isDarkMode ? 'bg-[#0f0f0f] text-white' : 'bg-zinc-50 text-zinc-900'}`}>
      <Header />
      <div className="flex flex-1">
        <Sidebar playlists={s.playlists} onDeletePlaylist={deletePlaylist} onCreatePlaylist={createPlaylist} />
        <main className="flex-1 min-w-0">
          {/* Watch view */}
          {s.viewMode === 'watch' && s.selectedMediaItem ? (
            <div className="p-6 max-w-5xl">
              <div className="mb-4 flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={() => s.set({ viewMode: 'home', selectedMediaItem: null })} className={s.isDarkMode ? 'text-zinc-400 hover:text-white' : ''}>
                  ← Back to library
                </Button>
              </div>
              <PlayerPanel
                item={s.selectedMediaItem}
                playlists={s.playlists.map(p => ({ id: p.id, name: p.name }))}
                onFav={toggleFav} onDel={deleteMedia} onMove={moveMedia}
                onBack={() => s.set({ viewMode: 'home', selectedMediaItem: null })}
                onClose={() => s.set({ selectedMediaItem: null, viewMode: 'home' })}
              />
            </div>
          ) : (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold">{pageTitle}</h1>
                  <p className={`text-sm mt-1 ${s.isDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>{items.length} {items.length === 1 ? 'item' : 'items'}</p>
                </div>
                {s.filterType !== 'all' && (
                  <Button variant="outline" size="sm" onClick={() => s.set({ filterType: 'all' })}>
                    Clear filter: {s.filterType}
                  </Button>
                )}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className={`aspect-video rounded-xl ${s.isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                      <div className="mt-2 space-y-2">
                        <div className={`h-4 rounded w-3/4 ${s.isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                        <div className={`h-3 rounded w-1/2 ${s.isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 ${s.isDarkMode ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                    <svg className={`w-10 h-10 ${s.isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  </div>
                  <h3 className={`text-lg font-medium ${s.isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>No media found</h3>
                  <p className="text-sm text-zinc-500 mt-1">Click the <strong>Add</strong> button to save videos and audio</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {items.map(item => (
                    <MediaCard key={item.id} item={item} playlists={s.playlists.map(p => ({ id: p.id, name: p.name }))} onFav={toggleFav} onDel={deleteMedia} onMove={moveMedia} onPlay={(item) => s.set({ selectedMediaItem: item, viewMode: 'watch' })} />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <AddMediaDialog playlists={s.playlists} onAdd={addMedia} />
    </div>
  );
}