'use client';
import { type MediaItem } from '@/store/app-store';
import { useAppStore } from '@/store/app-store';
import { isYT, getEmbed } from './Header';
import { MoreVertical, Heart, Trash2, ListMusic, Play, Clock, Film, Music2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useState } from 'react';

const FALLBACK_THUMB = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" fill="%23333"><rect width="640" height="360"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999" font-size="48">&#9654;</text></svg>');

export default function MediaCard({ item, playlists, onFav, onDel, onMove, onPlay }: {
  item: MediaItem; playlists: { id: string; name: string }[];
  onFav: (id: string, v: boolean) => void; onDel: (id: string) => void;
  onMove: (id: string, pid: string | null) => void; onPlay: (item: MediaItem) => void;
}) {
  const { isDarkMode } = useAppStore();
  const [moveOpen, setMoveOpen] = useState(false);

  const thumb = item.thumbnailUrl || (item.type === 'video' ? FALLBACK_THUMB : null);
  const favBtnClass = item.isFavorite
    ? 'h-7 w-7 rounded-full text-red-500'
    : isDarkMode
      ? 'h-7 w-7 rounded-full text-zinc-600'
      : 'h-7 w-7 rounded-full text-zinc-400';

  return (
    <div className={`group rounded-xl overflow-hidden transition-all duration-200 hover:shadow-lg relative ${isDarkMode ? 'bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800' : 'bg-white border border-zinc-200 hover:shadow-zinc-200/50'}`}>
      <div className="relative aspect-video cursor-pointer overflow-hidden bg-zinc-900" onClick={() => onPlay(item)}>
        {item.type === 'audio' ? (
          <div className={`absolute inset-0 flex items-center justify-center ${isDarkMode ? 'bg-gradient-to-br from-zinc-800 to-zinc-900' : 'bg-gradient-to-br from-zinc-100 to-zinc-200'}`}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 ${isDarkMode ? 'bg-zinc-700' : 'bg-white shadow-md'}`}>
              <Music2 className={`h-7 w-7 ${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`} />
            </div>
          </div>
        ) : thumb ? (
          <img src={thumb} alt={item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={e => { (e.target as HTMLImageElement).src = FALLBACK_THUMB; }} />
        ) : null}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 shadow-xl">
            <Play className="h-5 w-5 text-white ml-0.5" fill="white" />
          </div>
        </div>
        {item.duration && <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">{item.duration}</div>}
        <div className={`absolute top-2 left-2 text-xs font-medium px-2 py-0.5 rounded-full ${item.type === 'video' ? 'bg-red-600/90 text-white' : 'bg-purple-600/90 text-white'}`}>
          {item.type === 'video' ? <span className="flex items-center gap-1"><Film className="h-3 w-3" />Video</span> : <span className="flex items-center gap-1"><Music2 className="h-3 w-3" />Audio</span>}
        </div>
      </div>
      <div className="p-3">
        <div className="flex gap-2.5">
          <div className="flex-1 min-w-0">
            <h3 className={`text-sm font-medium leading-snug line-clamp-2 cursor-pointer hover:underline ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`} onClick={() => onPlay(item)}>{item.title}</h3>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-500">
              {item.channelName && <span className="truncate">{item.channelName}</span>}
              {item.channelName && <span>·</span>}
              <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{item.watchCount}</span>
            </div>
            {item.playlist && <div className={`flex items-center gap-1 mt-1 text-xs ${isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}><ListMusic className="h-3 w-3" />{item.playlist.name}</div>}
          </div>
          <div className="flex flex-col items-end gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className={`h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${isDarkMode ? 'hover:bg-zinc-700 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-500'}`}><MoreVertical className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={isDarkMode ? 'bg-zinc-800 border-zinc-700' : ''}>
                <DropdownMenuItem onClick={() => onFav(item.id, item.isFavorite)} className={isDarkMode ? 'text-zinc-200 focus:bg-zinc-700' : ''}>
                  <Heart className={`h-4 w-4 mr-2 ${item.isFavorite ? 'text-red-500 fill-red-500' : ''}`} />{item.isFavorite ? 'Unfavorite' : 'Favorite'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setMoveOpen(true)} className={isDarkMode ? 'text-zinc-200 focus:bg-zinc-700' : ''}>
                  <ListMusic className="h-4 w-4 mr-2" />Move to Playlist
                </DropdownMenuItem>
                <DropdownMenuSeparator className={isDarkMode ? 'bg-zinc-700' : ''} />
                <DropdownMenuItem onClick={() => onDel(item.id)} className="text-red-500 focus:text-red-500"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon" className={favBtnClass} onClick={() => onFav(item.id, item.isFavorite)}>
              <Heart className={`h-4 w-4 ${item.isFavorite ? 'fill-red-500' : ''}`} />
            </Button>
          </div>
        </div>
      </div>
      {moveOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 rounded-xl" onClick={() => setMoveOpen(false)}>
          <div className={`rounded-lg p-4 shadow-xl w-64 ${isDarkMode ? 'bg-zinc-800 border border-zinc-700' : 'bg-white border'}`} onClick={e => e.stopPropagation()}>
            <p className={`text-sm font-medium mb-3 ${isDarkMode ? 'text-white' : ''}`}>Move to Playlist</p>
            <select
              className={`w-full rounded-md p-2 text-sm ${isDarkMode ? 'bg-zinc-700 border-zinc-600 text-white' : 'border'}`}
              value={item.playlistId || ''}
              onChange={e => { onMove(item.id, e.target.value || null); setMoveOpen(false); }}
            >
              <option value="">No Playlist</option>
              {playlists.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}