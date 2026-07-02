'use client';
import { type MediaItem } from '@/store/app-store';
import { useAppStore } from '@/store/app-store';
import { isYT, getEmbed } from './Header';
import { ArrowLeft, Heart, Share2, Trash2, ListMusic, Clock, Film, Music2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEffect, useRef } from 'react';

export default function PlayerPanel({ item, playlists, onFav, onDel, onMove, onBack, onClose }: {
  item: MediaItem; playlists: { id: string; name: string }[];
  onFav: (id: string, v: boolean) => void; onDel: (id: string) => void;
  onMove: (id: string, pid: string | null) => void; onBack: () => void; onClose: () => void;
}) {
  const { isDarkMode, set } = useAppStore();
  const embedUrl = isYT(item.url) ? getEmbed(item.url) : null;

  // Track play count
  const counted = useRef(false);
  useEffect(() => {
    if (!counted.current) {
      counted.current = true;
      fetch(`/api/media/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ watchCount: item.watchCount + 1 }) });
    }
  }, [item.id, item.watchCount]);

  return (
    <div className={`w-full ${isDarkMode ? 'bg-[#0f0f0f]' : 'bg-white'}`}>
      {/* Player */}
      <div className="w-full aspect-video bg-black rounded-xl overflow-hidden">
        {embedUrl ? (
          <iframe src={embedUrl} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        ) : item.type === 'audio' ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                <Music2 className="h-10 w-10 text-zinc-400" />
              </div>
              <audio controls autoPlay src={item.url} className="w-80" />
            </div>
          </div>
        ) : (
          <video controls autoPlay src={item.url} className="w-full h-full" />
        )}
      </div>

      {/* Info */}
      <div className="mt-4 flex gap-4">
        <div className="flex-1 min-w-0">
          <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>{item.title}</h1>
          <div className={`flex items-center gap-3 mt-2 text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            {item.channelName && <span>{item.channelName}</span>}
            {item.duration && <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{item.duration}</span>}
            <span className="flex items-center gap-1"><Play className="h-4 w-4" />{item.watchCount + 1} plays</span>
          </div>
          {item.playlist && <div className={`flex items-center gap-1 mt-1 text-sm ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}><ListMusic className="h-4 w-4" />{item.playlist.name}</div>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Select value={item.playlistId || '__none__'} onValueChange={v => onMove(item.id, v === '__none__' ? null : v)}>
            <SelectTrigger className={`w-40 h-9 text-sm ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-white' : ''}`}><SelectValue placeholder="Move to..." /></SelectTrigger>
            <SelectContent className={isDarkMode ? 'bg-zinc-800 border-zinc-700' : ''}>
              <SelectItem value="__none__">No Playlist</SelectItem>
              {playlists.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant={item.isFavorite ? 'default' : 'outline'} size="sm" className={item.isFavorite ? 'bg-red-600 hover:bg-red-700 text-white' : ''} onClick={() => onFav(item.id, item.isFavorite)}>
            <Heart className={`h-4 w-4 mr-1.5 ${item.isFavorite ? 'fill-white' : ''}`} />{item.isFavorite ? 'Favorited' : 'Favorite'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(item.url); }}>
            <Share2 className="h-4 w-4 mr-1.5" />Copy URL
          </Button>
          <Button variant="outline" size="sm" className="text-red-500 hover:text-red-600" onClick={() => onDel(item.id)}>
            <Trash2 className="h-4 w-4 mr-1.5" />Delete
          </Button>
        </div>
      </div>

      {/* URL display */}
      <div className={`mt-3 p-3 rounded-lg text-sm ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-400' : 'bg-zinc-50 border text-zinc-500'}`}>
        <span className="font-medium">Source: </span><span className="break-all">{item.url}</span>
      </div>
    </div>
  );
}