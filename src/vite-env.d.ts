declare module 'virtual:reverie-library' {
  export interface DiscoveredRawSong {
    id: string;
    folderName: string;
    title: string;
    artist: string;
    audioUrl: string;
    coverUrl: string | null;
    rawLyrics: string;
    lyricsFormat: 'lrc' | 'json' | 'plain';
    audioRelPath: string;
    coverRelPath: string | null;
  }

  export interface DiscoveredScenePhoto {
    id: string;
    label: string;
    filename: string;
    url: string;
  }

  export const DISCOVERED_LOCAL_SONGS: DiscoveredRawSong[];
  export const DISCOVERED_SCENE_PHOTOS: DiscoveredScenePhoto[];
}
