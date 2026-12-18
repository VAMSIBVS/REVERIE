import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DISCOVERED_SCENE_PHOTOS } from 'virtual:reverie-library';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Compass,
  Disc3,
  Heart,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  List,
  ListMusic,
  ListPlus,
  Moon,
  Pause,
  Play,
  Plus,
  Search,
  Shuffle,
  Sliders,
  Trash2,
  Waves,
  X,
} from 'lucide-react';
import { EMOTIONAL_COLLECTIONS } from '../../data/collections';
import { formatDuration } from '../../engines/AtmosphereEngine';
import type {
  SavedLyricMoment,
  Season,
  Song,
  TimeOfDay,
  UserPersonalization,
} from '../../types/reverie';
import { AtmospherePopover } from '../Atmosphere/AtmospherePopover';
import type { SlicedWavesSettings } from '../reactbits/SlicedWaves';
import { SlicedWavesCustomizer } from '../reactbits/SlicedWavesCustomizer';

interface MusicLibraryProps {
  songs: Song[];
  timeOfDay: TimeOfDay;
  season: Season;
  personalization: UserPersonalization;
  slicedWavesEnabled: boolean;
  slicedWavesSettings: SlicedWavesSettings;
  currentSongId: string | null;
  isPlaying: boolean;
  onSelectSong: (song: Song, startTime?: number) => void;
  onToggleFavouriteSong: (songId: string) => void;
  onRemoveLyricMoment: (id: string) => void;
  onSetAtmosphere: (time: TimeOfDay | 'auto', season: Season | 'auto', cosmicDrift?: boolean) => void;
  onToggleReducedMotion: () => void;
  onToggleSoundEffects: () => void;
  onToggleSlicedWaves: () => void;
  onChangeSlicedWavesSettings: (next: SlicedWavesSettings) => void;
  onCreatePlaylist: (name: string, initialSongId?: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onToggleSongInPlaylist: (playlistId: string, songId: string) => void;
  onCollectionChange?: (collectionId: string) => void;
}

type NavTab = 'library' | 'explore' | 'collection';
type SortMode = 'recent' | 'title' | 'artist';

function getCollectionIcon(id: string) {
  switch (id) {
    case 'midnight-thoughts':
      return <Moon className="w-3.5 h-3.5" />;
    case 'main-character-energy':
      return <Layers className="w-3.5 h-3.5" />;
    case 'the-nostalgia-room':
      return <ImageIcon className="w-3.5 h-3.5" />;
    case 'rainy-day-memories':
      return <CloudRain className="w-3.5 h-3.5" />;
    default:
      return <Disc3 className="w-3.5 h-3.5" />;
  }
}

export const MusicLibrary: React.FC<MusicLibraryProps> = ({
  songs,
  timeOfDay,
  season,
  personalization,
  slicedWavesEnabled,
  slicedWavesSettings,
  currentSongId,
  isPlaying,
  onSelectSong,
  onToggleFavouriteSong,
  onRemoveLyricMoment,
  onSetAtmosphere,
  onToggleReducedMotion,
  onToggleSoundEffects,
  onToggleSlicedWaves,
  onChangeSlicedWavesSettings,
  onCreatePlaylist,
  onDeletePlaylist,
  onToggleSongInPlaylist,
  onCollectionChange,
}) => {
  const [activeTab, setActiveTab] = useState<NavTab>('library');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [selectedCollection, setSelectedCollection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewPlaylistForm, setShowNewPlaylistForm] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [playlistMenuSongId, setPlaylistMenuSongId] = useState<string | null>(null);
  const [showWavesCustomizer, setShowWavesCustomizer] = useState(false);
  const [exploreArtist, setExploreArtist] = useState<string>('ALL');
  const [exploreMood, setExploreMood] = useState<string>('ALL');
  const [featuredOffset, setFeaturedOffset] = useState(0);
  const [recentPage, setRecentPage] = useState(0);
  const [moodOffset, setMoodOffset] = useState(0);
  const pillsRef = useRef<HTMLDivElement | null>(null);

  const playlists = personalization.playlists ?? [];
  const activePlaylist = selectedCollection.startsWith('playlist:')
    ? playlists.find((p) => p.id === selectedCollection.slice('playlist:'.length)) ?? null
    : null;
  const heroPhotoUrl = DISCOVERED_SCENE_PHOTOS[0]?.url ?? null;

  const handleSelectCollection = (id: string) => {
    setSelectedCollection(id);
    if (activeTab === 'explore') {
      setActiveTab('library');
    }
    onCollectionChange?.(id);
  };

  const artistsList = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of songs) {
      counts.set(s.artist, (counts.get(s.artist) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [songs]);

  const moodsList = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of songs) {
      for (const tag of s.moodTags) {
        const clean = tag.trim().toLowerCase();
        if (!clean) continue;
        counts.set(clean, (counts.get(clean) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 14);
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = songs.filter((song) => {
      if (activeTab === 'explore') {
        if (exploreArtist !== 'ALL' && song.artist !== exploreArtist) return false;
        if (
          exploreMood !== 'ALL' &&
          !song.moodTags.some((t) => t.trim().toLowerCase() === exploreMood)
        ) {
          return false;
        }
      } else {
        const matchesCollection =
          selectedCollection === 'ALL'
            ? true
            : selectedCollection === 'FAVOURITES'
            ? personalization.favouriteSongIds.includes(song.id)
            : selectedCollection.startsWith('playlist:')
            ? activePlaylist
              ? activePlaylist.songIds.includes(song.id)
              : false
            : song.collectionIds.includes(selectedCollection);

        if (!matchesCollection) return false;
      }
      if (!q) return true;

      return (
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.moodTags.some((t) => t.toLowerCase().includes(q)) ||
        song.rawLyrics.toLowerCase().includes(q)
      );
    });

    if (sortMode === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortMode === 'artist') {
      return [...list].sort((a, b) => a.artist.localeCompare(b.artist));
    }
    return list;
  }, [
    songs,
    activeTab,
    exploreArtist,
    exploreMood,
    selectedCollection,
    searchQuery,
    personalization.favouriteSongIds,
    activePlaylist,
    sortMode,
  ]);

  const featuredBaseIndex = useMemo(() => {
    const idx = songs.findIndex((s) => s.title.toLowerCase().includes('beginning'));
    return idx >= 0 ? idx : 0;
  }, [songs]);

  const featuredIndex =
    songs.length > 0
      ? ((featuredBaseIndex + featuredOffset) % songs.length + songs.length) % songs.length
      : 0;
  const featuredSong = songs[featuredIndex] ?? null;

  const recentPageCount = Math.max(1, Math.ceil(songs.length / 3));
  const safeRecentPage = ((recentPage % recentPageCount) + recentPageCount) % recentPageCount;
  const recentSlice = songs.slice(safeRecentPage * 3, safeRecentPage * 3 + 3);

  const defaultMoodIndex = useMemo(() => {
    let targetId = 'rainy-day-memories';
    if (season === 'monsoon') targetId = 'rainy-day-memories';
    else if (timeOfDay === 'midnight') targetId = 'midnight-thoughts';
    else if (timeOfDay === 'evening') targetId = 'the-nostalgia-room';
    const idx = EMOTIONAL_COLLECTIONS.findIndex((c) => c.id === targetId);
    return idx >= 0 ? idx : 0;
  }, [season, timeOfDay]);

  const moodIndex =
    ((defaultMoodIndex + moodOffset) % EMOTIONAL_COLLECTIONS.length +
      EMOTIONAL_COLLECTIONS.length) %
    EMOTIONAL_COLLECTIONS.length;
  const moodOfMoment = EMOTIONAL_COLLECTIONS[moodIndex] ?? EMOTIONAL_COLLECTIONS[0];

  const scrollPillsLeft = () => {
    pillsRef.current?.scrollBy({ left: -260, behavior: 'smooth' });
  };

  const scrollPillsRight = () => {
    pillsRef.current?.scrollBy({ left: 260, behavior: 'smooth' });
  };

  const handleShufflePlayExplore = () => {
    const pool = filteredSongs.length > 0 ? filteredSongs : songs;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    onSelectSong(pick);
  };

  const handlePlayMoodOfMoment = () => {
    handleSelectCollection(moodOfMoment.id);
    const matching = songs.find((s) => s.collectionIds.includes(moodOfMoment.id)) ?? songs[0];
    if (matching) onSelectSong(matching);
  };

  return (
    <div className="relative z-10 min-h-screen w-full text-white selection:bg-white selection:text-black overflow-x-hidden">
      {/* LEFT VERTICAL EDITORIAL MARGIN RAIL */}
      <aside
        className="pointer-events-none fixed left-3 top-1/2 -translate-y-1/2 z-20 hidden xl:flex flex-col items-center gap-4 text-[9px] font-mono-code tracking-[0.34em] uppercase text-white/28 select-none"
        aria-hidden="true"
      >
        <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          + &nbsp; MUSIC &nbsp; / &nbsp; MEMORIES &nbsp; / &nbsp; MOODS &nbsp; +
        </span>
      </aside>

      {/* SUBTLE EDITORIAL CHARCOAL DEPTH WASH (no background photograph, no glowing orbs) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[300px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 18% 0%, rgba(255, 255, 255, 0.045) 0%, rgba(160, 178, 204, 0.02) 45%, transparent 75%), linear-gradient(180deg, rgba(12, 13, 17, 0.72) 0%, rgba(5, 6, 9, 0) 100%)',
        }}
        aria-hidden="true"
      />

      {/* TOP NAVIGATION HEADER */}
      <header className="sticky top-0 z-30 px-5 sm:px-10 xl:pl-14 pt-5 pb-3 backdrop-blur-md bg-gradient-to-b from-[#06080d]/85 via-[#06080d]/60 to-transparent">
        <div className="max-w-[1340px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('library');
              setExploreArtist('ALL');
              setExploreMood('ALL');
              handleSelectCollection('ALL');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-2 font-serif-poetic text-xl sm:text-[1.45rem] tracking-[0.26em] text-white leading-none cursor-pointer hover:opacity-85 transition-opacity"
          >
            <span>REVERIE</span>
          </button>

          {/* Segmented Navigation Pill (Library | Explore | Collection) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center p-1 rounded-full bg-white/[0.06] border border-white/[0.1] backdrop-blur-xl"
          >
            {(
              [
                { id: 'library', label: 'Library' },
                { id: 'explore', label: 'Explore' },
                { id: 'collection', label: 'Collection' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-[0.02em] transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#090b10] shadow-[0_2px_12px_rgba(255,255,255,0.25)]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Rounded Search Input Pill */}
          <div className="flex items-center gap-2.5 flex-1 min-w-[200px] max-w-md px-4 py-2 rounded-full bg-[#0a0c12]/70 border border-white/[0.12] focus-within:border-white/35 backdrop-blur-xl transition-colors">
            <Search className="w-3.5 h-3.5 text-white/45 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, artists, or lyrics..."
              className="w-full bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-white/45 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right: Atmosphere Popover + Sliced Waves Toggle & Customizer */}
          <div className="flex items-center gap-2">
            <AtmospherePopover
              timeOfDay={timeOfDay}
              season={season}
              timeOverride={personalization.timeOverride}
              seasonOverride={personalization.seasonOverride}
              cosmicDrift={personalization.cosmicDrift}
              reducedMotion={personalization.reducedMotion}
              soundEffectsEnabled={personalization.soundEffectsEnabled}
              onSetAtmosphere={onSetAtmosphere}
              onToggleReducedMotion={onToggleReducedMotion}
              onToggleSoundEffects={onToggleSoundEffects}
            />

            <button
              type="button"
              role="switch"
              aria-checked={slicedWavesEnabled}
              onClick={onToggleSlicedWaves}
              title={slicedWavesEnabled ? 'Switch to Atmosphere background' : 'Switch to Sliced Waves background'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-mono-code tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                slicedWavesEnabled
                  ? 'bg-white text-black border-white font-medium'
                  : 'border-white/15 bg-[#0b0e16]/75 text-white/70 hover:text-white hover:border-white/40'
              }`}
            >
              <Waves className="w-3.5 h-3.5" />
              <span>Waves: {slicedWavesEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {slicedWavesEnabled && (
              <button
                type="button"
                onClick={() => setShowWavesCustomizer((v) => !v)}
                title="Customize Sliced Waves background"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-mono-code tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  showWavesCustomizer
                    ? 'bg-white text-black border-white font-medium'
                    : 'border-white/15 bg-[#0b0e16]/75 text-white/80 hover:text-white hover:border-white/45'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Customize</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* SIDE CUSTOMIZER DRAWER FOR SLICED WAVES BACKGROUND */}
      <AnimatePresence>
        {showWavesCustomizer && slicedWavesEnabled && (
          <SlicedWavesCustomizer
            settings={slicedWavesSettings}
            onChange={onChangeSlicedWavesSettings}
            onClose={() => setShowWavesCustomizer(false)}
          />
        )}
      </AnimatePresence>

      {/* MAIN CONTENT CONTAINER */}
      <main className="relative z-10 max-w-[1340px] mx-auto px-5 sm:px-10 xl:pl-14 pb-32">
        {/* COMPACT TYPOGRAPHY-LED EDITORIAL HERO */}
        <section className="relative pt-4 sm:pt-6 pb-5 border-b border-white/[0.06] mb-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="max-w-2xl">
              <p className="font-mono-code text-[10px] tracking-[0.28em] uppercase text-white/45 mb-2">
                YOUR PERSONAL ARCHIVE
              </p>
              <h1 className="font-serif-poetic font-light text-4xl sm:text-5xl md:text-[3.25rem] text-white/95 leading-[1.06] tracking-[-0.015em]">
                A little <span className="font-editorial italic text-white">universe</span> of songs.
              </h1>
            </div>
            <p className="text-xs sm:text-[13px] text-white/50 tracking-[0.01em] md:pb-1">
              Songs, memories, moods — all in one place.
            </p>
          </div>
        </section>

        {/* ROUNDED EMOTIONAL COLLECTIONS PILL RIBBON */}
        <section className="relative flex items-center gap-2 mb-6">
          <button
            type="button"
            onClick={scrollPillsLeft}
            aria-label="Scroll collections left"
            className="flex w-8 h-8 rounded-full border border-white/15 bg-[#0b0e16]/80 text-white/65 hover:text-white hover:border-white/40 items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>

          <div
            ref={pillsRef}
            className="flex items-center gap-2.5 overflow-x-auto py-1.5 no-scrollbar flex-1"
          >
            <button
              type="button"
              onClick={() => handleSelectCollection('ALL')}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                selectedCollection === 'ALL'
                  ? 'bg-white text-[#090b10] border-white shadow-[0_0_24px_rgba(255,255,255,0.32)]'
                  : 'bg-[#0b0e16]/75 text-white/75 border-white/[0.12] hover:border-white/35 hover:text-white backdrop-blur-md'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>All Songs</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono-code ${
                  selectedCollection === 'ALL'
                    ? 'bg-black/10 text-black/75'
                    : 'bg-white/10 text-white/60'
                }`}
              >
                {songs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectCollection('FAVOURITES')}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                selectedCollection === 'FAVOURITES'
                  ? 'bg-white text-[#090b10] border-white shadow-[0_0_24px_rgba(255,255,255,0.32)]'
                  : 'bg-[#0b0e16]/75 text-white/75 border-white/[0.12] hover:border-white/35 hover:text-white backdrop-blur-md'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Favourites</span>
              <span
                className={`text-[10px] font-mono-code ${
                  selectedCollection === 'FAVOURITES' ? 'text-black/70' : 'text-white/45'
                }`}
              >
                {personalization.favouriteSongIds.length}
              </span>
            </button>

            {/* User Custom Playlists */}
            {playlists.map((pl) => {
              const key = `playlist:${pl.id}`;
              const isActive = selectedCollection === key;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => handleSelectCollection(key)}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#090b10] border-white shadow-[0_0_24px_rgba(255,255,255,0.32)]'
                      : 'bg-[#0b0e16]/75 text-white/80 border-white/[0.15] hover:border-white/40 hover:text-white backdrop-blur-md'
                  }`}
                >
                  <ListMusic className="w-3.5 h-3.5" />
                  <span>{pl.name}</span>
                  <span
                    className={`text-[10px] font-mono-code ${
                      isActive ? 'text-black/70' : 'text-white/45'
                    }`}
                  >
                    {pl.songIds.length}
                  </span>
                </button>
              );
            })}

            {/* Create New Playlist Trigger */}
            <button
              type="button"
              onClick={() => setShowNewPlaylistForm((v) => !v)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-dashed border-white/25 bg-white/[0.04] hover:bg-white/[0.1] hover:border-white/50 text-xs font-medium text-white/80 hover:text-white transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Playlist</span>
            </button>

            {EMOTIONAL_COLLECTIONS.map((col) => {
              const isActive = selectedCollection === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleSelectCollection(col.id)}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#090b10] border-white shadow-[0_0_24px_rgba(255,255,255,0.32)]'
                      : 'bg-[#0b0e16]/75 text-white/75 border-white/[0.12] hover:border-white/35 hover:text-white backdrop-blur-md'
                  }`}
                >
                  {getCollectionIcon(col.id)}
                  <span className="capitalize">{col.name.toLowerCase()}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={scrollPillsRight}
            aria-label="Scroll collections right"
            className="flex w-8 h-8 rounded-full border border-white/15 bg-[#0b0e16]/80 text-white/65 hover:text-white hover:border-white/40 items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>

        {/* INLINE CREATE PLAYLIST BAR */}
        {showNewPlaylistForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPlaylistName.trim()) return;
              onCreatePlaylist(newPlaylistName.trim());
              setNewPlaylistName('');
              setShowNewPlaylistForm(false);
            }}
            className="mb-6 flex flex-wrap items-center gap-2.5 p-3.5 rounded-2xl border border-white/15 bg-[#0b0e16]/90 backdrop-blur-xl"
          >
            <ListMusic className="w-4 h-4 text-white/60 ml-1" />
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Name your playlist (e.g. Late Night Drive)..."
              autoFocus
              className="flex-1 min-w-[200px] bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-medium cursor-pointer"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowNewPlaylistForm(false)}
              className="px-3 py-1.5 rounded-full border border-white/15 text-xs text-white/65 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}

        {/* EXPLORE TAB VIEW (when user clicks "Explore" in top nav) */}
        {activeTab === 'explore' ? (
          <section className="mb-8 p-5 sm:p-6 rounded-2xl border border-white/[0.1] bg-[#0b0e16]/70 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <p className="font-mono-code text-[10px] tracking-[0.24em] uppercase text-white/45 mb-1">
                  DISCOVER EVERY TRACK
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-white">
                  Explore the Archive
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {(exploreArtist !== 'ALL' || exploreMood !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setExploreArtist('ALL');
                      setExploreMood('ALL');
                    }}
                    aria-label="Reset explore filters"
                    className="px-3.5 py-2 rounded-full border border-white/15 text-xs text-white/70 hover:text-white hover:border-white/40 cursor-pointer transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleShufflePlayExplore}
                  aria-label="Play random track"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#090b10] text-xs font-medium hover:opacity-90 cursor-pointer transition-opacity shadow-[0_6px_24px_rgba(255,255,255,0.2)]"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Surprise Me</span>
                </button>
              </div>
            </div>

            {/* Artist Filter Chips */}
            <div className="mb-4">
              <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/45 mb-2">
                Artists
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExploreArtist('ALL')}
                  className={`px-3.5 py-1.5 rounded-full border text-xs transition-all cursor-pointer ${
                    exploreArtist === 'ALL'
                      ? 'bg-white text-black border-white font-medium'
                      : 'border-white/12 bg-white/[0.04] text-white/75 hover:text-white hover:border-white/35'
                  }`}
                >
                  All Artists ({songs.length})
                </button>
                {artistsList.map(([artist, count]) => (
                  <button
                    key={artist}
                    type="button"
                    onClick={() => setExploreArtist(artist)}
                    className={`px-3.5 py-1.5 rounded-full border text-xs transition-all cursor-pointer ${
                      exploreArtist === artist
                        ? 'bg-white text-black border-white font-medium'
                        : 'border-white/12 bg-white/[0.04] text-white/75 hover:text-white hover:border-white/35'
                    }`}
                  >
                    {artist} <span className="opacity-55 ml-0.5">{count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mood Tag Filter Chips */}
            <div>
              <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/45 mb-2">
                Moods &amp; Vibes
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setExploreMood('ALL')}
                  className={`px-3 py-1 rounded-full border text-[11px] font-mono-code uppercase tracking-[0.08em] transition-all cursor-pointer ${
                    exploreMood === 'ALL'
                      ? 'bg-white text-black border-white font-medium'
                      : 'border-white/12 bg-white/[0.03] text-white/65 hover:text-white hover:border-white/35'
                  }`}
                >
                  All Moods
                </button>
                {moodsList.map(([mood, count]) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setExploreMood(mood)}
                    className={`px-3 py-1 rounded-full border text-[11px] font-mono-code uppercase tracking-[0.08em] transition-all cursor-pointer ${
                      exploreMood === mood
                        ? 'bg-white text-black border-white font-medium'
                        : 'border-white/12 bg-white/[0.03] text-white/65 hover:text-white hover:border-white/35'
                    }`}
                  >
                    {mood} <span className="opacity-50">{count}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        ) : activeTab === 'collection' ? (
          <section className="mb-12">
            <h2 className="font-editorial text-2xl sm:text-3xl text-white mb-5">
              Emotional Collections
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* User Custom Playlists */}
            {playlists.map((pl) => {
              const key = `playlist:${pl.id}`;
              const isActive = selectedCollection === key;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    handleSelectCollection(key);
                    setActiveTab('library');
                  }}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#090b10] border-white shadow-[0_0_24px_rgba(255,255,255,0.32)]'
                      : 'bg-[#0b0e16]/75 text-white/80 border-white/[0.15] hover:border-white/40 hover:text-white backdrop-blur-md'
                  }`}
                >
                  <ListMusic className="w-3.5 h-3.5" />
                  <span>{pl.name}</span>
                  <span
                    className={`text-[10px] font-mono-code ${
                      isActive ? 'text-black/70' : 'text-white/45'
                    }`}
                  >
                    {pl.songIds.length}
                  </span>
                </button>
              );
            })}

            {/* Create New Playlist Trigger */}
            <button
              type="button"
              onClick={() => setShowNewPlaylistForm((v) => !v)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-dashed border-white/25 bg-white/[0.04] hover:bg-white/[0.1] hover:border-white/50 text-xs font-medium text-white/80 hover:text-white transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Playlist</span>
            </button>

            {EMOTIONAL_COLLECTIONS.map((col) => {
                const count = songs.filter((s) => s.collectionIds.includes(col.id)).length;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      handleSelectCollection(col.id);
                      setActiveTab('library');
                    }}
                    className="group text-left p-5 rounded-2xl border border-white/[0.1] bg-[#0b0e16]/75 hover:bg-[#111521]/85 hover:border-white/30 backdrop-blur-xl transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="p-2 rounded-full bg-white/[0.08] text-white/80">
                        {getCollectionIcon(col.id)}
                      </span>
                      <span className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-white/45">
                        {count} {count === 1 ? 'track' : 'tracks'}
                      </span>
                    </div>
                    <h3 className="font-editorial text-xl text-white capitalize">
                      {col.name.toLowerCase()}
                    </h3>
                    <p className="text-xs text-white/50 mt-1">{col.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          /* 3-COLUMN FEATURE STRIP: Featured Experience | Recently Added | Mood of the Moment */
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
            {/* Featured Experience */}
            {featuredSong && (
              <div className="lg:col-span-5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-white/65">
                  <div className="flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-white/50" />
                    <span className="font-medium tracking-[0.02em]">Featured Experience</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setFeaturedOffset((n) => n - 1)}
                      aria-label="Previous featured song"
                      className="w-6 h-6 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/35 text-white/65 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeaturedOffset((n) => n + 1)}
                      aria-label="Next featured song"
                      className="w-6 h-6 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/35 text-white/65 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  data-song-card="true"
                  onClick={() => onSelectSong(featuredSong)}
                  className="group relative h-[108px] rounded-2xl border border-white/[0.12] hover:border-white/30 overflow-hidden cursor-pointer flex items-center justify-between px-4 transition-all shadow-[0_14px_40px_rgba(0,0,0,0.55)]"
                >
                  {(heroPhotoUrl || featuredSong.coverUrl) && (
                    <img
                      src={heroPhotoUrl ?? featuredSong.coverUrl ?? ''}
                      alt=""
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                    />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(8,12,22,0.88) 0%, rgba(12,18,34,0.45) 55%, rgba(8,12,22,0.68) 100%)',
                    }}
                  />

                  <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/20 shrink-0 shadow-lg bg-black/50">
                      {featuredSong.coverUrl && (
                        <img
                          src={featuredSong.coverUrl}
                          alt={featuredSong.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-editorial text-2xl text-white leading-tight truncate">
                        {featuredSong.title}
                      </p>
                      <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/60 mt-0.5 truncate">
                        {featuredSong.artist}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 w-10 h-10 rounded-full bg-white text-[#090b10] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform shrink-0">
                    {currentSongId === featuredSong.id && isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current translate-x-[1px]" />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Recently Added */}
            <div className="lg:col-span-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 text-xs text-white/65">
                <div className="flex items-center gap-2">
                  <Disc3 className="w-3.5 h-3.5 text-white/50" />
                  <span className="font-medium tracking-[0.02em]">Recently Added</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-[9px] font-mono-code tracking-[0.14em] uppercase text-white/70">
                    {songs.length} NEW
                  </span>
                </div>
                <span className="font-mono-code text-[10px] text-white/40">
                  {safeRecentPage + 1}/{recentPageCount}
                </span>
              </div>

              <div className="h-[108px] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRecentPage((p) => p - 1)}
                  aria-label="Previous recently added songs"
                  className="w-7 h-7 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/35 text-white/60 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <div className="flex-1 h-full flex items-center gap-2.5 min-w-0">
                  {recentSlice.map((s) => (
                    <button
                      key={`recent-${s.id}`}
                      type="button"
                      data-song-card="true"
                      onClick={() => onSelectSong(s)}
                      title={`${s.title} — ${s.artist}`}
                      className="group relative h-full aspect-square rounded-2xl overflow-hidden border border-white/[0.12] hover:border-white/40 bg-[#0d1018] cursor-pointer transition-all shrink-0"
                    >
                      {s.coverUrl ? (
                        <img
                          src={s.coverUrl}
                          alt={s.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-editorial text-2xl text-white/40">
                          {s.title.slice(0, 1)}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                        <Play className="w-4 h-4 text-white fill-current opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setRecentPage((p) => p + 1)}
                  aria-label="Next recently added songs"
                  className="w-7 h-7 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/35 text-white/60 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Mood of the Moment */}
            <div className="lg:col-span-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 text-xs text-white/65">
                <div className="flex items-center gap-2">
                  <AudioLines className="w-3.5 h-3.5 text-white/50" />
                  <span className="font-medium tracking-[0.02em]">Mood of the Moment</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMoodOffset((n) => n - 1)}
                    aria-label="Previous mood"
                    className="w-6 h-6 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/35 text-white/65 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoodOffset((n) => n + 1)}
                    aria-label="Next mood"
                    className="w-6 h-6 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.12] hover:border-white/35 text-white/65 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlayMoodOfMoment}
                className="group relative h-[108px] w-full rounded-2xl border border-white/[0.12] hover:border-white/30 overflow-hidden cursor-pointer flex items-center justify-between px-4 text-left transition-all shadow-[0_14px_40px_rgba(0,0,0,0.55)]"
              >
                {(heroPhotoUrl || featuredSong?.coverUrl) && (
                  <img
                    src={heroPhotoUrl ?? featuredSong?.coverUrl ?? ''}
                    alt=""
                    className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(8,14,24,0.88) 0%, rgba(12,20,34,0.52) 60%, rgba(8,14,24,0.72) 100%)',
                  }}
                />
                <div className="relative z-10 min-w-0 pr-2">
                  <p className="font-editorial text-xl text-white leading-tight capitalize truncate">
                    {moodOfMoment.name.toLowerCase()}
                  </p>
                  <p className="text-[11px] text-white/55 mt-0.5 truncate">
                    {moodOfMoment.subtitle}
                  </p>
                </div>
                <div className="relative z-10 w-9 h-9 rounded-full bg-white text-[#090b10] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform shrink-0">
                  <Play className="w-3.5 h-3.5 fill-current translate-x-[1px]" />
                </div>
              </button>
            </div>
          </section>
        )}

        {/* YOUR LIBRARY SECTION */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-baseline gap-3">
              <h2 className="font-editorial text-2xl sm:text-[1.75rem] text-white">
                {activeTab === 'explore'
                  ? exploreArtist !== 'ALL'
                    ? exploreArtist
                    : exploreMood !== 'ALL'
                    ? `Explore · ${exploreMood}`
                    : 'All Songs'
                  : selectedCollection === 'ALL'
                  ? 'Your Library'
                  : selectedCollection === 'FAVOURITES'
                  ? 'Saved Favourites'
                  : activePlaylist
                  ? activePlaylist.name
                  : EMOTIONAL_COLLECTIONS.find((c) => c.id === selectedCollection)?.name.toLowerCase() ??
                    'Your Library'}
              </h2>
              <span className="text-xs text-white/45">
                {filteredSongs.length} {filteredSongs.length === 1 ? 'Track' : 'Tracks'}
              </span>
              {activePlaylist && (
                <button
                  type="button"
                  onClick={() => {
                    onDeletePlaylist(activePlaylist.id);
                    handleSelectCollection('ALL');
                  }}
                  title="Delete playlist"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/15 text-[10px] font-mono-code uppercase tracking-[0.12em] text-white/55 hover:text-white hover:border-white/40 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Sort Selector */}
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort tracks"
                className="px-3 py-1.5 rounded-full bg-[#0b0e16]/80 border border-white/[0.12] text-xs text-white/75 focus:outline-none focus:border-white/35 cursor-pointer"
              >
                <option value="recent" className="bg-[#0b0e16]">
                  Sort: Recently Added
                </option>
                <option value="title" className="bg-[#0b0e16]">
                  Sort: Title A–Z
                </option>
                <option value="artist" className="bg-[#0b0e16]">
                  Sort: Artist
                </option>
              </select>

              {/* Grid / List Toggle */}
              <div className="flex items-center p-0.5 rounded-full bg-[#0b0e16]/80 border border-white/[0.12]">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white text-black'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white text-black'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {filteredSongs.length === 0 ? (
            <div className="py-20 text-center border border-white/10 rounded-2xl bg-[#0b0e16]/60 backdrop-blur-md">
              <p className="font-editorial text-2xl text-white/80">No tracks match this filter yet.</p>
              <button
                type="button"
                onClick={() => {
                  setExploreArtist('ALL');
                  setExploreMood('ALL');
                  handleSelectCollection('ALL');
                  setSearchQuery('');
                }}
                className="mt-5 px-4 py-2 rounded-full bg-white text-black text-xs font-medium cursor-pointer"
              >
                Show All Tracks
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            /* ROUNDED EDITORIAL ARTWORK GRID (Matches Reference Mockup) */
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {filteredSongs.map((song, idx) => {
                const isFav = personalization.favouriteSongIds.includes(song.id);
                const isCurrent = currentSongId === song.id;

                return (
                  <motion.article
                    key={song.id}
                    data-song-card="true"
                    initial={personalization.reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                    onClick={() => onSelectSong(song)}
                    className="group cursor-pointer flex flex-col"
                  >
                    <div
                      className={`relative aspect-square w-full rounded-2xl overflow-hidden bg-[#0e1118] border transition-all duration-400 shadow-[0_12px_36px_rgba(0,0,0,0.45)] ${
                        isCurrent
                          ? 'border-white/55 ring-1 ring-white/25'
                          : 'border-white/[0.1] group-hover:border-white/35'
                      }`}
                    >
                      {song.coverUrl ? (
                        <img
                          src={song.coverUrl}
                          alt={`${song.title} by ${song.artist}`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center font-editorial text-4xl text-white/30"
                          style={{ backgroundColor: song.palette.bgMid }}
                        >
                          {song.title.slice(0, 1)}
                        </div>
                      )}

                      {/* Hover Play Overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors duration-300 flex items-center justify-center">
                        <div className="w-11 h-11 rounded-full bg-white text-[#090b10] flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 shadow-xl">
                          {isCurrent && isPlaying ? (
                            <Pause className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current translate-x-[1px]" />
                          )}
                        </div>
                      </div>

                      {/* Favourite Toggle */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavouriteSong(song.id);
                        }}
                        aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
                        className={`absolute top-2.5 right-2.5 z-30 p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
                          isFav
                            ? 'bg-black/60 text-white opacity-100'
                            : 'bg-black/40 text-white/70 opacity-0 group-hover:opacity-100 hover:text-white'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" fill={isFav ? '#ffffff' : 'none'} />
                      </button>

                      {/* Add to Playlist Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlaylistMenuSongId((cur) => (cur === song.id ? null : song.id));
                        }}
                        aria-label="Add to playlist"
                        title="Add to playlist"
                        className="absolute bottom-2.5 right-2.5 z-30 p-2 rounded-full bg-black/55 backdrop-blur-md text-white/75 opacity-0 group-hover:opacity-100 hover:text-white transition-all cursor-pointer"
                      >
                        <ListPlus className="w-3.5 h-3.5" />
                      </button>

                      {playlistMenuSongId === song.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute inset-x-2 bottom-12 z-30 rounded-xl border border-white/20 bg-[#0b0d14]/95 backdrop-blur-xl p-2 shadow-2xl flex flex-col gap-1"
                        >
                          <span className="font-mono-code text-[9px] uppercase tracking-[0.16em] text-white/50 px-1.5">
                            Playlists
                          </span>
                          {playlists.length === 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setPlaylistMenuSongId(null);
                                setShowNewPlaylistForm(true);
                              }}
                              className="text-left text-[11px] text-white/80 hover:text-white px-1.5 py-1 rounded hover:bg-white/10 cursor-pointer"
                            >
                              + Create first playlist
                            </button>
                          ) : (
                            playlists.map((pl) => {
                              const inPl = pl.songIds.includes(song.id);
                              return (
                                <button
                                  key={pl.id}
                                  type="button"
                                  onClick={() => onToggleSongInPlaylist(pl.id, song.id)}
                                  className={`flex items-center justify-between text-left text-[11px] px-2 py-1 rounded cursor-pointer ${
                                    inPl
                                      ? 'bg-white text-black font-medium'
                                      : 'text-white/85 hover:bg-white/10'
                                  }`}
                                >
                                  <span className="truncate">{pl.name}</span>
                                  {inPl && <Check className="w-3 h-3 shrink-0" />}
                                </button>
                              );
                            })
                          )}
                        </div>
                      )}

                      {/* Active Playing Pill */}
                      {isCurrent && (
                        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[9px] font-mono-code tracking-[0.18em] uppercase text-white flex items-center gap-1.5">
                          {isPlaying && (
                            <span className="inline-flex items-end gap-[2px] h-2.5" aria-hidden="true">
                              <span className="w-[2px] h-full bg-white animate-[pulse_0.9s_ease-in-out_infinite]" />
                              <span className="w-[2px] h-1.5 bg-white/80 animate-[pulse_0.7s_ease-in-out_0.15s_infinite]" />
                              <span className="w-[2px] h-2 bg-white animate-[pulse_1.1s_ease-in-out_0.3s_infinite]" />
                            </span>
                          )}
                          <span>{isPlaying ? 'PLAYING' : 'PAUSED'}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2.5 px-1">
                      <p className="text-sm font-medium text-white/95 truncate">{song.title}</p>
                      <p className="text-xs text-white/50 truncate mt-0.5">{song.artist}</p>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            /* CLEAN EDITORIAL LIST VIEW */
            <div className="rounded-2xl border border-white/[0.1] bg-[#0b0e16]/65 backdrop-blur-xl divide-y divide-white/[0.07] overflow-hidden">
              {filteredSongs.map((song, idx) => {
                const isFav = personalization.favouriteSongIds.includes(song.id);
                const isCurrent = currentSongId === song.id;
                return (
                  <div
                    key={song.id}
                    onClick={() => onSelectSong(song)}
                    className="group flex items-center gap-4 py-3 px-4 hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <span className="font-mono-code text-[11px] text-white/35 w-6">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="w-11 h-11 rounded-lg shrink-0 overflow-hidden bg-[#111] border border-white/10">
                      {song.coverUrl && (
                        <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">{song.title}</p>
                      <p className="text-xs text-white/50 truncate">{song.artist}</p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavouriteSong(song.id);
                      }}
                      aria-label="Toggle favourite"
                      className="p-2 text-white/45 hover:text-white cursor-pointer"
                    >
                      <Heart className="w-4 h-4" fill={isFav ? '#ffffff' : 'none'} />
                    </button>

                    <span className="font-mono-code text-[10px] tracking-[0.14em] uppercase text-white/50 w-16 text-right">
                      {isCurrent && isPlaying ? 'PLAYING' : '▶'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* SAVED LYRIC MOMENTS */}
        {personalization.savedLyricMoments.length > 0 && (
          <section className="mt-14 pt-8 border-t border-white/[0.08]">
            <div className="flex items-center gap-2 text-xs font-mono-code tracking-[0.2em] uppercase text-white/50 mb-4">
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved Lyric Moments</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {personalization.savedLyricMoments.map((m: SavedLyricMoment) => {
                const s = songs.find((x) => x.id === m.songId);
                if (!s) return null;
                return (
                  <div
                    key={m.id}
                    className="p-4 rounded-2xl border border-white/10 bg-[#0b0e16]/70 backdrop-blur-md flex flex-col justify-between gap-3"
                  >
                    <p className="font-editorial italic text-lg text-white/90 leading-snug">
                      &ldquo;{m.text}&rdquo;
                    </p>
                    <div className="flex items-center justify-between text-[10px] font-mono-code tracking-[0.14em] uppercase text-white/45">
                      <span className="truncate">
                        {s.title} · {formatDuration(m.timestamp)}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectSong(s, Math.max(0, m.timestamp - 0.2))}
                          className="px-2.5 py-1 rounded-full bg-white text-black font-medium cursor-pointer"
                        >
                          Replay
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveLyricMoment(m.id)}
                          aria-label="Remove moment"
                          className="text-white/40 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
