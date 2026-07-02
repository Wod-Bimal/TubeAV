import { create } from 'zustand';

export interface Playlist {
  id: string;
  name: string;
  description?: string | null;
  icon: string;
  _count?: { mediaItems: number };
}

export interface MediaItem {
  id: string;
  title: string;
  url: string;
  type: 'video' | 'audio';
  thumbnailUrl?: string | null;
  duration?: string | null;
  channelName?: string | null;
  playlistId?: string | null;
  playlist?: Playlist | null;
  isFavorite: boolean;
  watchCount: number;
  createdAt: string;
}

export type ViewMode = 'home' | 'favorites' | 'playlist' | 'watch';
export type FilterType = 'all' | 'video' | 'audio';

interface AppStore {
  mediaItems: MediaItem[];
  playlists: Playlist[];
  viewMode: ViewMode;
  selectedPlaylistId: string | null;
  selectedMediaItem: MediaItem | null;
  searchQuery: string;
  filterType: FilterType;
  sidebarOpen: boolean;
  addDialogOpen: boolean;
  isDarkMode: boolean;
  set: (partial: Partial<AppStore>) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  mediaItems: [],
  playlists: [],
  viewMode: 'home',
  selectedPlaylistId: null,
  selectedMediaItem: null,
  searchQuery: '',
  filterType: 'all',
  sidebarOpen: true,
  addDialogOpen: false,
  isDarkMode: false,
  set: (p) => set(p),
}));