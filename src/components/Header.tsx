'use client';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Menu, Search, Moon, Sun, Plus, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';

export function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}
export function getThumb(url: string) {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : null;
}
export function getEmbed(url: string) {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}
export function isYT(url: string) { return !!extractYouTubeId(url); }

export default function Header() {
  const { sidebarOpen, set, searchQuery, isDarkMode } = useAppStore();
  const [q, setQ] = useState(searchQuery);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 0);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { const t = setTimeout(() => set({ searchQuery: q }), 300); return () => clearTimeout(t); }, [q, set]);
  useEffect(() => { setQ(searchQuery); }, [searchQuery]);

  const toggleTheme = () => {
    const next = !isDarkMode;
    set({ isDarkMode: next });
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    set({ isDarkMode: dark });
    document.documentElement.classList.toggle('dark', dark);
  }, [set]);

  return (
    <header className={`sticky top-0 z-50 h-14 flex items-center justify-between px-4 border-b backdrop-blur-sm transition-colors ${scrolled ? (isDarkMode ? 'bg-[#0f0f0f]/95 border-zinc-800' : 'bg-white/95 border-zinc-200') : (isDarkMode ? 'bg-[#0f0f0f] border-zinc-800' : 'bg-white border-zinc-200')}`}>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => set({ sidebarOpen: !sidebarOpen })}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => set({ viewMode: 'home', selectedPlaylistId: null, selectedMediaItem: null })}>
          <div className="bg-red-600 rounded-lg p-1.5"><Youtube className="h-4 w-4 text-white" /></div>
          <span className="text-lg font-bold tracking-tight hidden sm:inline">MyLibrary</span>
        </div>
      </div>
      <div className="flex-1 max-w-xl mx-4">
        <div className="relative flex">
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search your library..." className={`rounded-l-full rounded-r-none border-r-0 h-10 px-4 text-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500' : ''}`} />
          <Button variant="outline" className={`rounded-r-full rounded-l-none border-l-0 h-10 px-5 ${isDarkMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-50 border-zinc-300'}`}>
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={toggleTheme}>
          {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        <Button onClick={() => set({ addDialogOpen: true })} className="rounded-full bg-red-600 hover:bg-red-700 text-white gap-1.5 h-9 px-4">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline text-sm font-medium">Add</span>
        </Button>
      </div>
    </header>
  );
}