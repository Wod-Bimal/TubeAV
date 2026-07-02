'use client';
import { useAppStore, type Playlist } from '@/store/app-store';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isYT, getThumb } from './Header';
import { Play, Link, AlertCircle, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export default function AddMediaDialog({ playlists, onAdd }: { playlists: Playlist[]; onAdd: (data: Record<string, unknown>) => void }) {
  const { addDialogOpen, isDarkMode, set } = useAppStore();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'video' | 'audio'>('video');
  const [channel, setChannel] = useState('');
  const [dur, setDur] = useState('');
  const [playlistId, setPlaylistId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUrl = (v: string) => {
    setUrl(v); setError('');
    if (isYT(v)) { setType('video'); }
  };

  const submit = async () => {
    if (!url.trim()) { setError('URL is required'); return; }
    try { new URL(url.trim()); } catch { setError('Invalid URL'); return; }
    if (!title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    try {
      onAdd({
        title: title.trim(), url: url.trim(), type,
        thumbnailUrl: isYT(url) ? getThumb(url) : null,
        duration: dur.trim() || null,
        channelName: channel.trim() || null,
        playlistId: playlistId || null,
      });
      setUrl(''); setTitle(''); setType('video'); setChannel(''); setDur(''); setPlaylistId(''); setError('');
      set({ addDialogOpen: false });
    } catch { setError('Failed to add'); } finally { setLoading(false); }
  };

  const ic = isDarkMode ? 'bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500' : '';
  return (
    <Dialog open={addDialogOpen} onOpenChange={o => set({ addDialogOpen: o })}>
      <DialogContent className={`sm:max-w-lg ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : ''}`}>
        <DialogHeader><DialogTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-white' : ''}`}><Play className="h-5 w-5 text-red-500" />Add to Library</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Media URL <span className="text-red-500">*</span></label>
            <div className="relative mt-1.5">
              <Link className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`} />
              <Input value={url} onChange={e => handleUrl(e.target.value)} placeholder="Paste YouTube or audio URL..." className={`pl-10 ${ic}`} />
            </div>
            {isYT(url) && <div className="flex items-center gap-1.5 mt-1.5 text-sm text-green-600"><CheckCircle className="h-3.5 w-3.5" />YouTube detected</div>}
            {url && !isYT(url) && <div className={`flex items-center gap-1.5 mt-1.5 text-sm ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}><AlertCircle className="h-3.5 w-3.5" />Will be embedded directly</div>}
          </div>
          {isYT(url) && getThumb(url) && <img src={getThumb(url)!} alt="preview" className="w-40 rounded-lg border border-zinc-700" />}
          <div>
            <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Title <span className="text-red-500">*</span></label>
            <Input value={title} onChange={e => { setTitle(e.target.value); setError(''); }} placeholder="Give it a name..." className={`mt-1.5 ${ic}`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Type</label>
              <Select value={type} onValueChange={v => setType(v as 'video' | 'audio')}>
                <SelectTrigger className={`mt-1.5 ${ic}`}><SelectValue /></SelectTrigger>
                <SelectContent className={isDarkMode ? 'bg-zinc-800 border-zinc-700' : ''}><SelectItem value="video">Video</SelectItem><SelectItem value="audio">Audio</SelectItem></SelectContent>
              </Select>
            </div>
            <div>
              <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Channel / Artist</label>
              <Input value={channel} onChange={e => setChannel(e.target.value)} placeholder="Creator name" className={`mt-1.5 ${ic}`} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Duration</label>
              <Input value={dur} onChange={e => setDur(e.target.value)} placeholder="3:45" className={`mt-1.5 ${ic}`} />
            </div>
            <div>
              <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Playlist</label>
              <Select value={playlistId} onValueChange={setPlaylistId}>
                <SelectTrigger className={`mt-1.5 ${ic}`}><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent className={isDarkMode ? 'bg-zinc-800 border-zinc-700' : ''}><SelectItem value="none">None</SelectItem>{playlists.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          {error && <div className="flex items-center gap-1.5 text-sm text-red-500 bg-red-500/10 p-2 rounded-md"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => set({ addDialogOpen: false })}>Cancel</Button>
          <Button onClick={submit} disabled={loading || !url.trim() || !title.trim()} className="bg-red-600 hover:bg-red-700 text-white">{loading ? 'Adding...' : 'Add to Library'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}