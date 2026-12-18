import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

const VIRTUAL_MODULE_ID = 'virtual:reverie-library';
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_MODULE_ID;

const AUDIO_EXTS = new Set(['.mp3', '.wav', '.flac', '.ogg', '.m4a', '.aac']);
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);
const LYRIC_EXTS = new Set(['.lrc', '.txt', '.json']);

const MIME_TYPES: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.txt': 'text/plain; charset=utf-8',
  '.lrc': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function findMusicRootDir(workspaceRoot: string): string | null {
  const entries = fs.readdirSync(workspaceRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const lower = entry.name.toLowerCase();
    if (
      lower === 'songs,lyrics,coverphoto' ||
      lower === 'songs,lyrics,coverpghoto' ||
      (lower.includes('songs') && lower.includes('lyrics'))
    ) {
      return path.join(workspaceRoot, entry.name);
    }
  }
  return null;
}

const METADATA_OVERRIDES: Record<string, { title: string; artist: string }> = {
  'after party': { title: 'After Party', artist: 'Don Toliver' },
  'aria math': { title: 'Aria Math', artist: 'C418' },
  'asterick orange': { title: 'Asterisk', artist: 'ORANGE RANGE' },
  'creator mc': { title: 'Creator', artist: 'Lena Raine' },
  'drieton mc': { title: 'Dreiton', artist: 'C418' },
  'e85': { title: 'E85', artist: 'Don Toliver' },
  'last stand': { title: 'The Last Stand', artist: 'Choir Edit' },
  'solace': { title: 'Solace', artist: 'Instrumental' },
  'ye ishq ishq': { title: 'Move — Yeh Ishq Ishq', artist: 'Shashwat Sachdev, Sonu Nigam & Reble' },
  'you_travis': { title: 'You (feat. Travis Scott)', artist: 'Don Toliver' },
};

function cleanTrackString(raw: string): string {
  return raw
    .replace(/\((official\s*audio|official\s*video|lyrics?|audio|visualizer|official\s*visualizer|hd|hq)\)/gi, '')
    .replace(/\[(official\s*audio|official\s*video|lyrics?|audio|visualizer|official\s*visualizer)\]/gi, '')
    .replace(/\s+lyrics\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTitleAndArtist(folderName: string, audioFilename: string): { title: string; artist: string } {
  const override = METADATA_OVERRIDES[folderName.toLowerCase()];
  if (override) return override;

  const audioBase = cleanTrackString(path.basename(audioFilename, path.extname(audioFilename)));
  // Audio filename usually follows "Artist - Title" (e.g. "Djo - End Of Beginning")
  if (audioBase.includes(' - ')) {
    const [left, ...rest] = audioBase.split(' - ');
    const artist = left.trim();
    const title = rest.join(' - ').trim();
    if (artist && title) {
      return { title, artist };
    }
  }

  // Fallback to folder name "Title - Artist"
  const cleanFolder = cleanTrackString(folderName);
  if (cleanFolder.includes(' - ')) {
    const [left, ...rest] = cleanFolder.split(' - ');
    return {
      title: left.trim(),
      artist: rest.join(' - ').trim() || 'Unknown Artist',
    };
  }

  return { title: cleanFolder || audioBase, artist: 'Unknown Artist' };
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface DiscoveredRawSong {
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

interface DiscoveredScenePhoto {
  id: string;
  label: string;
  filename: string;
  url: string;
}

function scanScenePhotos(workspaceRoot: string): { photosDir: string | null; photos: DiscoveredScenePhoto[] } {
  const photosDir = path.join(workspaceRoot, 'photos');
  if (!fs.existsSync(photosDir) || !fs.statSync(photosDir).isDirectory()) {
    return { photosDir: null, photos: [] };
  }
  const files = fs
    .readdirSync(photosDir, { withFileTypes: true })
    .filter((f) => f.isFile() && IMAGE_EXTS.has(path.extname(f.name).toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  const photos: DiscoveredScenePhoto[] = files.map((f) => {
    const base = path.basename(f.name, path.extname(f.name));
    const label = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      id: `photo-${slugify(base)}`,
      label,
      filename: f.name,
      url: `/scene-photos/${encodeURIComponent(f.name)}`,
    };
  });

  return { photosDir, photos };
}

function scanLocalLibrary(workspaceRoot: string): { rootDir: string | null; songs: DiscoveredRawSong[] } {
  const rootDir = findMusicRootDir(workspaceRoot);
  if (!rootDir || !fs.existsSync(rootDir)) {
    return { rootDir: null, songs: [] };
  }

  const subdirs = fs
    .readdirSync(rootDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const songs: DiscoveredRawSong[] = [];

  for (const dir of subdirs) {
    const folderPath = path.join(rootDir, dir.name);
    const files = fs.readdirSync(folderPath, { withFileTypes: true }).filter((f) => f.isFile());

    let audioFile: string | null = null;
    let coverFile: string | null = null;
    let lyricFile: string | null = null;

    for (const f of files) {
      const ext = path.extname(f.name).toLowerCase();
      if (!audioFile && AUDIO_EXTS.has(ext)) {
        audioFile = f.name;
      } else if (!coverFile && IMAGE_EXTS.has(ext)) {
        coverFile = f.name;
      } else if (LYRIC_EXTS.has(ext)) {
        // Prefer .lrc or .json over plain .txt if both exist
        if (!lyricFile || ext === '.lrc' || ext === '.json') {
          lyricFile = f.name;
        }
      }
    }

    if (!audioFile) continue;

    const { title, artist } = parseTitleAndArtist(dir.name, audioFile);
    const encodedFolder = encodeURIComponent(dir.name);
    const audioUrl = `/local-media/${encodedFolder}/${encodeURIComponent(audioFile)}`;
    const coverUrl = coverFile ? `/local-media/${encodedFolder}/${encodeURIComponent(coverFile)}` : null;

    let rawLyrics = '';
    let lyricsFormat: 'lrc' | 'json' | 'plain' = 'plain';

    if (lyricFile) {
      const fullLyricPath = path.join(folderPath, lyricFile);
      rawLyrics = fs.readFileSync(fullLyricPath, 'utf-8');
      const lExt = path.extname(lyricFile).toLowerCase();
      if (lExt === '.json') {
        lyricsFormat = 'json';
      } else if (lExt === '.lrc' || /\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/.test(rawLyrics)) {
        lyricsFormat = 'lrc';
      } else {
        lyricsFormat = 'plain';
      }
    }

    songs.push({
      id: slugify(`${artist}-${title}`) || slugify(dir.name),
      folderName: dir.name,
      title,
      artist,
      audioUrl,
      coverUrl,
      rawLyrics,
      lyricsFormat,
      audioRelPath: path.join(dir.name, audioFile),
      coverRelPath: coverFile ? path.join(dir.name, coverFile) : null,
    });
  }

  return { rootDir, songs };
}

export function reverieLocalLibraryPlugin(): Plugin {
  let config: ResolvedConfig;
  let workspaceRoot = process.cwd();

  return {
    name: 'vite-plugin-reverie-library',

    configResolved(resolved) {
      config = resolved;
      workspaceRoot = resolved.root;
    },

    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_ID;
      }
      return null;
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        const { songs } = scanLocalLibrary(workspaceRoot);
        const { photos } = scanScenePhotos(workspaceRoot);
        return [
          `export const DISCOVERED_LOCAL_SONGS = ${JSON.stringify(songs, null, 2)};`,
          `export const DISCOVERED_SCENE_PHOTOS = ${JSON.stringify(photos, null, 2)};`,
        ].join('\n');
      }
      return null;
    },

    configureServer(server) {
      const { rootDir } = scanLocalLibrary(workspaceRoot);
      const { photosDir } = scanScenePhotos(workspaceRoot);

      const invalidate = () => {
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };

      // Watch local music folder & scene photos folder so newly added files trigger automatic reload
      if (rootDir) server.watcher.add(rootDir);
      if (photosDir) server.watcher.add(photosDir);
      if (rootDir || photosDir) {
        server.watcher.on('add', (p) => {
          if ((rootDir && p.startsWith(rootDir)) || (photosDir && p.startsWith(photosDir))) invalidate();
        });
        server.watcher.on('unlink', (p) => {
          if ((rootDir && p.startsWith(rootDir)) || (photosDir && p.startsWith(photosDir))) invalidate();
        });
      }

      // Serve /scene-photos/<file> directly from photos/ folder
      server.middlewares.use('/scene-photos', (req, res, next) => {
        const { photosDir: activePhotosDir } = scanScenePhotos(workspaceRoot);
        if (!activePhotosDir || !req.url) return next();

        const cleanUrl = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
        const resolvedPath = path.resolve(activePhotosDir, cleanUrl);
        if (!resolvedPath.startsWith(path.resolve(activePhotosDir))) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        if (!fs.existsSync(resolvedPath) || !fs.statSync(resolvedPath).isFile()) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        const stat = fs.statSync(resolvedPath);
        const ext = path.extname(resolvedPath).toLowerCase();
        res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
        res.setHeader('Content-Length', String(stat.size));
        res.setHeader('Cache-Control', 'no-cache');
        res.statusCode = 200;
        fs.createReadStream(resolvedPath).pipe(res);
      });

      // Serve /local-media/<folder>/<file> directly from disk with HTTP 206 Range support for audio seeking
      server.middlewares.use('/local-media', (req, res, next) => {
        const { rootDir: activeRoot } = scanLocalLibrary(workspaceRoot);
        if (!activeRoot || !req.url) return next();

        const cleanUrl = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
        const resolvedPath = path.resolve(activeRoot, cleanUrl);

        // Path traversal guard
        if (!resolvedPath.startsWith(path.resolve(activeRoot))) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }

        if (!fs.existsSync(resolvedPath) || !fs.statSync(resolvedPath).isFile()) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }

        const stat = fs.statSync(resolvedPath);
        const ext = path.extname(resolvedPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const range = req.headers.range;

        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'no-cache');

        if (range) {
          const match = /bytes=(\d+)-(\d*)/.exec(range);
          if (match) {
            const start = parseInt(match[1], 10);
            const end = match[2] ? Math.min(stat.size - 1, parseInt(match[2], 10)) : stat.size - 1;
            if (start >= stat.size || start > end) {
              res.statusCode = 416;
              res.setHeader('Content-Range', `bytes */${stat.size}`);
              res.end();
              return;
            }
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
            res.setHeader('Content-Length', String(end - start + 1));
            fs.createReadStream(resolvedPath, { start, end }).pipe(res);
            return;
          }
        }

        res.statusCode = 200;
        res.setHeader('Content-Length', String(stat.size));
        fs.createReadStream(resolvedPath).pipe(res);
      });
    },

    // Copy read-only local assets into dist/local-media during production build (never modifying originals)
    closeBundle() {
      if (config.command !== 'build') return;
      const { rootDir, songs } = scanLocalLibrary(workspaceRoot);
      if (!rootDir) return;

      const outBase = path.resolve(workspaceRoot, config.build.outDir, 'local-media');
      for (const s of songs) {
        const filesToCopy = [s.audioRelPath, s.coverRelPath].filter((x): x is string => Boolean(x));
        for (const rel of filesToCopy) {
          const srcFile = path.join(rootDir, rel);
          const dstFile = path.join(outBase, rel);
          fs.mkdirSync(path.dirname(dstFile), { recursive: true });
          fs.copyFileSync(srcFile, dstFile);
        }
      }

      const { photosDir, photos } = scanScenePhotos(workspaceRoot);
      if (photosDir && photos.length > 0) {
        const outPhotos = path.resolve(workspaceRoot, config.build.outDir, 'scene-photos');
        fs.mkdirSync(outPhotos, { recursive: true });
        for (const p of photos) {
          fs.copyFileSync(path.join(photosDir, p.filename), path.join(outPhotos, p.filename));
        }
      }
    },
  };
}
