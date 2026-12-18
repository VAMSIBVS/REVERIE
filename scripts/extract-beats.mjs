import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const AUDIO_EXTS = new Set(['.mp3', '.wav', '.flac', '.ogg', '.m4a', '.aac']);
const METADATA_OVERRIDES = {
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

function cleanTrackString(raw) {
  return raw
    .replace(/\((official\s*audio|official\s*video|lyrics?|audio|visualizer|official\s*visualizer|hd|hq)\)/gi, '')
    .replace(/\[(official\s*audio|official\s*video|lyrics?|audio|visualizer|official\s*visualizer)\]/gi, '')
    .replace(/\s+lyrics\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTitleAndArtist(folderName, audioFilename) {
  const override = METADATA_OVERRIDES[folderName.toLowerCase()];
  if (override) return override;
  const audioBase = cleanTrackString(path.basename(audioFilename, path.extname(audioFilename)));
  if (audioBase.includes(' - ')) {
    const [left, ...rest] = audioBase.split(' - ');
    const artist = left.trim();
    const title = rest.join(' - ').trim();
    if (artist && title) return { title, artist };
  }
  const cleanFolder = cleanTrackString(folderName);
  if (cleanFolder.includes(' - ')) {
    const [left, ...rest] = cleanFolder.split(' - ');
    return { title: left.trim(), artist: rest.join(' - ').trim() || 'Unknown Artist' };
  }
  return { title: cleanFolder || audioBase, artist: 'Unknown Artist' };
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const rootDir = path.resolve(process.cwd(), 'songs,lyrics,coverpghoto');
const SONGS = fs
  .readdirSync(rootDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((d) => {
    const folderPath = path.join(rootDir, d.name);
    const audioFile = fs
      .readdirSync(folderPath, { withFileTypes: true })
      .find((f) => f.isFile() && AUDIO_EXTS.has(path.extname(f.name).toLowerCase()));
    if (!audioFile) return null;
    const { title, artist } = parseTitleAndArtist(d.name, audioFile.name);
    return {
      songId: slugify(`${artist}-${title}`) || slugify(d.name),
      file: path.join('songs,lyrics,coverpghoto', d.name, audioFile.name),
    };
  })
  .filter(Boolean);

const SAMPLE_RATE = 11025;
const HOP = 256; // ~23.2ms per frame

function extractBeats(mp3Path) {
  // Decode low-passed kick/bass band (25Hz-170Hz) directly via ffmpeg into 16-bit mono PCM
  const pcm = execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-i', mp3Path,
      '-ac', '1',
      '-ar', String(SAMPLE_RATE),
      '-af', 'highpass=f=28,lowpass=f=165',
      '-f', 's16le',
      'pipe:1',
    ],
    { maxBuffer: 64 * 1024 * 1024 }
  );

  const sampleCount = Math.floor(pcm.length / 2);
  const frameCount = Math.floor(sampleCount / HOP);
  const rms = new Float32Array(frameCount);

  for (let f = 0; f < frameCount; f++) {
    let sumSq = 0;
    const base = f * HOP * 2;
    for (let i = 0; i < HOP; i++) {
      const s = pcm.readInt16LE(base + i * 2) / 32768;
      sumSq += s * s;
    }
    rms[f] = Math.sqrt(sumSq / HOP);
  }

  // Positive first-order energy flux (sharp kick drum attacks)
  const flux = new Float32Array(frameCount);
  for (let f = 1; f < frameCount; f++) {
    const diff = rms[f] - rms[f - 1];
    flux[f] = diff > 0 ? diff : 0;
  }

  // Compute 62nd percentile RMS energy so we focus on MAIN musical sections (choruses, drops, strong accents)
  // and ignore quiet verses or minor background taps
  const sortedRms = Array.from(rms).sort((a, b) => a - b);
  const p62Rms = sortedRms[Math.floor(sortedRms.length * 0.62)] ?? 0.08;
  const energyFloor = Math.max(0.08, p62Rms);

  // Local adaptive threshold over a +/-24 frame (~1.1s) sliding window
  const win = 24;
  const beats = [];
  const strengths = [];
  let lastBeatTime = -1;
  const minInterval = 0.85; // Selective spacing: strong main accents only, never jittering on every sub-beat

  for (let f = 2; f < frameCount - 2; f++) {
    if (flux[f] <= flux[f - 1] || flux[f] < flux[f + 1]) continue;

    let sum = 0;
    let cnt = 0;
    const start = Math.max(0, f - win);
    const end = Math.min(frameCount - 1, f + win);
    for (let k = start; k <= end; k++) {
      sum += flux[k];
      cnt++;
    }
    const localMean = sum / Math.max(1, cnt);
    const t = Number(((f * HOP) / SAMPLE_RATE).toFixed(3));

    // Only capture strong, meaningful musical beats in active/energetic sections
    if (flux[f] > localMean * 2.45 && rms[f] >= energyFloor && t - lastBeatTime >= minInterval) {
      const strength = Math.min(1, Number((0.55 + (flux[f] / (localMean + 0.001)) * 0.12).toFixed(2)));
      beats.push(t);
      strengths.push(strength);
      lastBeatTime = t;
    }
  }

  return { beats, strengths };
}

const out = {};
for (const s of SONGS) {
  const full = path.resolve(process.cwd(), s.file);
  if (!fs.existsSync(full)) {
    console.warn('Missing:', full);
    continue;
  }
  const res = extractBeats(full);
  out[s.songId] = res;
  console.log(`${s.songId}: ${res.beats.length} exact beats detected (first 8: ${res.beats.slice(0, 8).join(', ')})`);
}

fs.writeFileSync(
  path.resolve(process.cwd(), 'src/data/songBeats.json'),
  JSON.stringify(out, null, 2),
  'utf-8'
);
console.log('Saved src/data/songBeats.json');
