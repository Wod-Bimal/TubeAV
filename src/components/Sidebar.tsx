'use client';
import { useAppStore, type Playlist } from '@/store/app-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Home, Heart, Film, Music, ListMusic, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export default function Sidebar({ playlists, onDeletePlaylist, onCreatePlaylist }: {
  playlists: Playlist[];
  onDeletePlaylist: (id: string) => void;
  onCreatePlaylist: (name: string) => void;
}) {
  const { viewMode, selectedPlaylistId, filterType, isDarkMode, set } = useAppStore();
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [delId, setDelId] = useState<string | null>(null);

  const go = (mode: 'home' | 'favorites') => set({ viewMode: mode, selectedPlaylistId: null, selectedMediaItem: null });
  const pickPlaylist = (id: string) => set({ viewMode: 'playlist', selectedPlaylistId: id, selectedMediaItem: null });

  const nav = [
    { icon: Home, label: 'Home', mode: 'home' as const },
    { icon: Heart, label: 'Favorites', mode: 'favorites' as const },
  ];
  const filters = [
    { icon: Film, label: 'Videos', type: 'video' as const },
    { icon: Music, label: 'Audio', type: 'audio' as const },
  ];

  const btnClass = (active: boolean) =>
    `w-full justify-start gap-5 h-10 px-3 rounded-lg font-normal text-sm ${active ? (isDarkMode ? 'bg-zinc-800 text-white font-medium' : 'bg-zinc-100 text-zinc-900 font-medium') : (isDarkMode ? 'text-zinc-300 hover:bg-zinc-800/50' : 'text-zinc-700 hover:bg-zinc-100')}`;

  if (!useAppStore(s => s.sidebarOpen)) return null;

  return (
    <>
      <aside className={`w-60 min-w-60 border-r overflow-hidden flex flex-col h-[calc(100vh-3.5rem)] sticky top-14 ${isDarkMode ? 'bg-[#0f0f0f] border-zinc-800' : 'bg-white border-zinc-200'}`}>
        <ScrollArea className="flex-1 px-3 py-3">
          <div className="space-y-0.5">
            {nav.map(n => (
              <Button key={n.mode} variant="ghost" className={btnClass(viewMode === n.mode && !selectedPlaylistId)} onClick={() => go(n.mode)}>
                <n.icon className="h-5 w-5 shrink-0" />{n.label}
              </Button>
            ))}
          </div>

          <Separator className={`my-3 ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />

          <p className={`px-3 mb-2 text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Filter</p>
          <div className="space-y-0.5">
            {filters.map(f => (
              <Button key={f.type} variant="ghost" className={btnClass(filterType === f.type)} onClick={() => set({ filterType: filterType === f.type ? 'all' : f.type })}>
                <f.icon className="h-5 w-5 shrink-0" />{f.label}
                {filterType === f.type && <Badge variant="secondary" className={`ml-auto text-xs h-5 px-1.5 ${isDarkMode ? 'bg-zinc-700 text-zinc-300' : 'bg-zinc-200'}`}>ON</Badge>}
              </Button>
            ))}
          </div>

          <Separator className={`my-3 ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />

          <div className="flex items-center justify-between px-3 mb-2">
            <p className={`text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Playlists</p>
            <Button variant="ghost" size="icon" className={`h-6 w-6 rounded-full ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-500'}`} onClick={() => setNewOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="space-y-0.5">
            {!playlists.length && <p className={`px-3 py-4 text-sm text-center ${isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>No playlists yet</p>}
            {playlists.map(p => (
              <div key={p.id} className={`group flex items-center rounded-lg ${viewMode === 'playlist' && selectedPlaylistId === p.id ? (isDarkMode ? 'bg-zinc-800' : 'bg-zinc-100') : ''}`}>
                <Button variant="ghost" className={btnClass(viewMode === 'playlist' && selectedPlaylistId === p.id)} onClick={() => pickPlaylist(p.id)}>
                  <ListMusic className="h-5 w-5 shrink-0" />
                  <span className="truncate flex-1">{p.name}</span>
                  {p._count && <span className={`text-xs ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{p._count.mediaItems}</span>}
                </Button>
                <Button variant="ghost" size="icon" className={`h-8 w-8 rounded-full mr-1 opacity-0 group-hover:opacity-100 transition-opacity ${isDarkMode ? 'hover:bg-zinc-700 text-zinc-500' : 'hover:bg-zinc-200 text-zinc-400'}`} onClick={e => { e.stopPropagation(); setDelId(p.id); }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className={isDarkMode ? 'bg-zinc-900 border-zinc-800' : ''}>
          <DialogHeader><DialogTitle className={isDarkMode ? 'text-white' : ''}>New Playlist</DialogTitle></DialogHeader>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Playlist name..." className={`mt-2 ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-white' : ''}`} onKeyDown={e => { if (e.key === 'Enter' && name.trim()) { onCreatePlaylist(name.trim()); setName(''); setNewOpen(false); } }} autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" disabled={!name.trim()} onClick={() => { onCreatePlaylist(name.trim()); setName(''); setNewOpen(false); }}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!delId} onOpenChange={() => setDelId(null)}>
        <DialogContent className={isDarkMode ? 'bg-zinc-900 border-zinc-800' : ''}>
          <DialogHeader><DialogTitle className={isDarkMode ? 'text-white' : ''}>Delete Playlist?</DialogTitle></DialogHeader>
          <p className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>Media items will be kept in your library.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDelId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => { if (delId) { onDeletePlaylist(delId); setDelId(null); } }}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}