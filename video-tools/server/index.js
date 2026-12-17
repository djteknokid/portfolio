const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
const os = require('os');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const YT_DLP = '/opt/homebrew/bin/yt-dlp';
const FFMPEG = '/opt/homebrew/bin/ffmpeg';
const COOKIES = ['--cookies-from-browser', 'chrome'];

app.post('/api/info', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL required' });

  const args = ['--dump-json', '--no-playlist', ...COOKIES, url];
  const proc = spawn(YT_DLP, args);
  let out = '';
  let err = '';
  proc.stdout.on('data', d => (out += d));
  proc.stderr.on('data', d => (err += d));
  proc.on('close', code => {
    if (code !== 0) return res.status(400).json({ error: err || 'Failed to fetch info' });
    try {
      const info = JSON.parse(out);

      // Find best video-only mp4/avc format per resolution tier
      const videoFormats = (info.formats || []).filter(f =>
        f.vcodec && f.vcodec !== 'none' &&
        f.acodec === 'none' &&
        f.ext === 'mp4' &&
        f.vcodec.startsWith('avc') &&
        f.height
      );

      // Deduplicate by height, keep highest tbr per height
      const byHeight = {};
      for (const f of videoFormats) {
        const h = f.height;
        if (!byHeight[h] || (f.tbr || 0) > (byHeight[h].tbr || 0)) {
          byHeight[h] = f;
        }
      }

      const videoOptions = Object.values(byHeight)
        .sort((a, b) => b.height - a.height)
        .map(f => ({
          formatId: f.format_id,
          height: f.height,
          label: `${f.height}p`,
          ext: 'mp4',
          filesize: f.filesize || f.filesize_approx || null,
        }));

      res.json({
        title: info.title,
        thumbnail: info.thumbnail,
        duration: info.duration_string || formatDuration(info.duration),
        durationSeconds: info.duration || 0,
        channel: info.uploader,
        formats: [
          ...videoOptions,
          { formatId: 'mp3', height: 0, label: 'MP3', ext: 'mp3', filesize: null },
        ],
      });
    } catch {
      res.status(500).json({ error: 'Failed to parse video info' });
    }
  });
});

const BEST_AUDIO = 'bestaudio[acodec~="^mp4a"]/bestaudio[ext=m4a]/bestaudio';

app.get('/api/download', async (req, res) => {
  const { url, formatId, startTime, endTime } = req.query;
  if (!url || !formatId) return res.status(400).json({ error: 'url and formatId required' });

  const ext = formatId === 'mp3' ? 'mp3' : 'mp4';
  const tmpBase = path.join(os.tmpdir(), `ytdl-${crypto.randomBytes(8).toString('hex')}`);
  const tmpFile = `${tmpBase}.${ext}`;

  const sectionArgs = (startTime || endTime)
    ? ['--download-sections', `*${startTime || '0'}-${endTime || 'inf'}`]
    : [];

  let args;
  if (formatId === 'mp3') {
    args = [
      '--no-playlist', ...COOKIES,
      '-x', '--audio-format', 'mp3',
      '--ffmpeg-location', path.dirname(FFMPEG),
      ...sectionArgs,
      '-o', tmpFile,
      url,
    ];
  } else {
    args = [
      '--no-playlist', ...COOKIES,
      '-f', `${formatId}+${BEST_AUDIO}`,
      '--merge-output-format', 'mp4',
      '--ffmpeg-location', path.dirname(FFMPEG),
      ...sectionArgs,
      '-o', tmpFile,
      url,
    ];
  }

  console.log('[yt-dlp] starting', formatId, url);
  const proc = spawn(YT_DLP, args);
  proc.stderr.on('data', d => process.stdout.write(d));

  proc.on('close', code => {
    if (code !== 0 || !fs.existsSync(tmpFile)) {
      fs.unlink(tmpFile, () => {});
      return res.status(500).json({ error: 'Download failed — check server logs' });
    }

    const stat = fs.statSync(tmpFile);
    console.log('[yt-dlp] done, size:', stat.size);
    res.setHeader('Content-Disposition', `attachment; filename="download.${ext}"`);
    res.setHeader('Content-Type', ext === 'mp3' ? 'audio/mpeg' : 'video/mp4');
    res.setHeader('Content-Length', stat.size);

    const stream = fs.createReadStream(tmpFile);
    stream.pipe(res);
    stream.on('close', () => fs.unlink(tmpFile, () => {}));
  });

  req.on('close', () => {
    proc.kill();
    fs.unlink(tmpFile, () => {});
  });
});

// Upload a local video file from the browser and return its temp path + duration
const multer = require('multer');
const upload = multer({ dest: os.tmpdir(), limits: { fileSize: 20 * 1024 * 1024 * 1024 } }); // 20 GB

app.post('/api/upload-video', upload.single('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const origExt = path.extname(req.file.originalname).toLowerCase() || '.mp4';
  const tmpPath = req.file.path;
  const tmpPathWithExt = tmpPath + origExt;
  const name = path.basename(req.file.originalname, origExt);

  // Rename so ffprobe and the browser both get the correct extension
  fs.renameSync(tmpPath, tmpPathWithExt);

  const FFPROBE = FFMPEG.replace('ffmpeg', 'ffprobe');
  const args = ['-v', 'quiet', '-print_format', 'json', '-show_format', tmpPathWithExt];
  const proc = spawn(FFPROBE, args);
  let out = '';
  proc.stdout.on('data', d => (out += d));
  proc.on('close', code => {
    if (code !== 0) return res.status(500).json({ error: 'ffprobe failed' });
    try {
      const info = JSON.parse(out);
      const duration = parseFloat(info.format?.duration || 0);
      res.json({ filePath: tmpPathWithExt, duration, name });
    } catch {
      res.status(500).json({ error: 'Failed to parse ffprobe output' });
    }
  });
});

// Serve local video files for the browser player
app.get('/api/local-video', (req, res) => {
  const { filePath } = req.query;
  if (!filePath) return res.status(400).json({ error: 'filePath required' });
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase().slice(1);
  const mime = ext === 'mov' ? 'video/quicktime' : ext === 'mkv' ? 'video/x-matroska' : 'video/mp4';
  const range = req.headers.range;

  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : Math.min(start + 10 * 1024 * 1024, stat.size - 1);
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': mime,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Length': stat.size, 'Content-Type': mime, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(filePath).pipe(res);
  }
});

// Get duration of a local file via ffprobe
app.post('/api/local-info', (req, res) => {
  const { filePath } = req.body;
  if (!filePath) return res.status(400).json({ error: 'filePath required' });
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });

  const FFPROBE = FFMPEG.replace('ffmpeg', 'ffprobe');
  const args = ['-v', 'quiet', '-print_format', 'json', '-show_format', filePath];
  const proc = spawn(FFPROBE, args);
  let out = '';
  proc.stdout.on('data', d => (out += d));
  proc.on('close', code => {
    if (code !== 0) return res.status(500).json({ error: 'ffprobe failed' });
    try {
      const info = JSON.parse(out);
      const duration = parseFloat(info.format?.duration || 0);
      const name = path.basename(filePath, path.extname(filePath));
      res.json({ duration, name });
    } catch {
      res.status(500).json({ error: 'Failed to parse ffprobe output' });
    }
  });
});

// Batch export clips from a local video
app.post('/api/export-clips', express.json({ limit: '1mb' }), (req, res) => {
  const { filePath, clips } = req.body;
  if (!filePath || !Array.isArray(clips) || clips.length === 0) {
    return res.status(400).json({ error: 'filePath and clips[] required' });
  }
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const outputDir = path.join(os.homedir(), 'Documents', 'VideoExport', today);
  fs.mkdirSync(outputDir, { recursive: true });

  // Export clips sequentially, streaming progress as newline-delimited JSON
  res.setHeader('Content-Type', 'application/x-ndjson');
  res.setHeader('Transfer-Encoding', 'chunked');

  let i = 0;
  function next() {
    if (i >= clips.length) {
      res.write(JSON.stringify({ done: true, outputDir }) + '\n');
      return res.end();
    }
    const clip = clips[i];
    const label = (clip.label || `clip-${i + 1}`).replace(/[^a-zA-Z0-9_\- ]/g, '').trim() || `clip-${i + 1}`;
    const outFile = path.join(outputDir, `${label}.mp4`);
    const duration = clip.end - clip.start;

    const args = [
      '-y',
      '-ss', String(clip.start),
      '-i', filePath,
      '-t', String(duration),
      '-c', 'copy',
      outFile,
    ];

    const proc = spawn(FFMPEG, args);
    proc.stderr.on('data', () => {}); // suppress ffmpeg noise
    proc.on('close', code => {
      res.write(JSON.stringify({ index: i, label, ok: code === 0, outFile }) + '\n');
      i++;
      next();
    });
  }
  next();
});

// Merge multiple video files into one
app.post('/api/merge-videos', express.json({ limit: '1mb' }), async (req, res) => {
  const { filePaths, label } = req.body;
  if (!Array.isArray(filePaths) || filePaths.length === 0) {
    return res.status(400).json({ error: 'filePaths[] required' });
  }
  for (const fp of filePaths) {
    if (!fs.existsSync(fp)) return res.status(404).json({ error: `File not found: ${fp}` });
  }

  const today = new Date().toISOString().slice(0, 10);
  const outputDir = path.join(os.homedir(), 'Documents', 'VideoExport', today);
  fs.mkdirSync(outputDir, { recursive: true });

  const outLabel = (label || 'merged').replace(/[^a-zA-Z0-9_\- ]/g, '').trim() || 'merged';
  const outFile = path.join(outputDir, `${outLabel}.mp4`);

  const tmpDir = path.join(os.tmpdir(), `merge-${crypto.randomBytes(6).toString('hex')}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const listFile = path.join(tmpDir, 'list.txt');
  fs.writeFileSync(listFile, filePaths.map(f => `file '${f}'`).join('\n'));

  try {
    await new Promise((resolve, reject) => {
      const args = ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', outFile];
      const proc = spawn(FFMPEG, args);
      proc.stderr.on('data', () => {});
      proc.on('close', code => code === 0 ? resolve() : reject(new Error('ffmpeg merge failed')));
    });
    res.json({ ok: true, outFile, outputDir });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    fs.unlink(listFile, () => {});
    fs.rmdir(tmpDir, () => {});
  }
});

// Export all clips concatenated into one file
app.post('/api/export-one-clip', express.json({ limit: '1mb' }), async (req, res) => {
  const { filePath, clips, label } = req.body;
  if (!filePath || !Array.isArray(clips) || clips.length === 0) {
    return res.status(400).json({ error: 'filePath and clips[] required' });
  }
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });

  const today = new Date().toISOString().slice(0, 10);
  const outputDir = path.join(os.homedir(), 'Documents', 'VideoExport', today);
  fs.mkdirSync(outputDir, { recursive: true });

  const sorted = [...clips].sort((a, b) => a.start - b.start);
  const tmpDir = path.join(os.tmpdir(), `concat-${crypto.randomBytes(6).toString('hex')}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  const tmpFiles = [];

  // Cut each segment to a temp file (stream copy)
  for (let i = 0; i < sorted.length; i++) {
    const clip = sorted[i];
    const tmpFile = path.join(tmpDir, `seg${i}.mp4`);
    tmpFiles.push(tmpFile);
    await new Promise((resolve, reject) => {
      const args = ['-y', '-ss', String(clip.start), '-i', filePath, '-t', String(clip.end - clip.start), '-c', 'copy', tmpFile];
      const proc = spawn(FFMPEG, args);
      proc.stderr.on('data', () => {});
      proc.on('close', code => code === 0 ? resolve() : reject(new Error(`ffmpeg segment ${i} failed`)));
    });
  }

  // Write concat list
  const listFile = path.join(tmpDir, 'list.txt');
  fs.writeFileSync(listFile, tmpFiles.map(f => `file '${f}'`).join('\n'));

  // Concat segments
  const outLabel = (label || 'combined').replace(/[^a-zA-Z0-9_\- ]/g, '').trim() || 'combined';
  const outFile = path.join(outputDir, `${outLabel}.mp4`);

  try {
    await new Promise((resolve, reject) => {
      const args = ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', outFile];
      const proc = spawn(FFMPEG, args);
      proc.stderr.on('data', () => {});
      proc.on('close', code => code === 0 ? resolve() : reject(new Error('ffmpeg concat failed')));
    });
    res.json({ ok: true, outFile, outputDir });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    // Clean up temp files
    tmpFiles.forEach(f => fs.unlink(f, () => {}));
    fs.unlink(listFile, () => {});
    fs.rmdir(tmpDir, () => {});
  }
});

function formatDuration(seconds) {
  if (!seconds) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

app.listen(3002, () => console.log('Server running on http://localhost:3002'));
