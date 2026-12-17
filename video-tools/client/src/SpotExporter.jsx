import { useState, useRef, useEffect, useCallback } from 'react'

const API = 'http://localhost:3002'

function formatSecs(s) {
  if (s == null || isNaN(s)) return '0:00'
  s = Math.max(0, s)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  const ms = Math.round((s % 1) * 10)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${ms}`
  return `${m}:${String(sec).padStart(2, '0')}.${ms}`
}

export default function SpotExporter() {
  const [fileObj, setFileObj] = useState(null)
  const [filePath, setFilePath] = useState(null)
  const [fileName, setFileName] = useState('')
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [inPoint, setInPoint] = useState(null)
  const [outPoint, setOutPoint] = useState(null)
  const [clips, setClips] = useState([])
  const [exporting, setExporting] = useState(false)
  const [exportResults, setExportResults] = useState([])
  const [outputDir, setOutputDir] = useState(null)
  const [exportingOne, setExportingOne] = useState(false)
  const [oneClipResult, setOneClipResult] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [maximized, setMaximized] = useState(false)
  const objectUrlRef = useRef(null)

  // Timeline zoom/pan state
  const [zoom, setZoom] = useState(1)       // 1 = full video visible
  const [panOffset, setPanOffset] = useState(0) // seconds from start at left edge

  const videoRef = useRef(null)
  const timelineRef = useRef(null)
  const panDrag = useRef(null)

  // Visible window in seconds
  const visibleDuration = duration / zoom
  const clampPan = useCallback((offset) => {
    return Math.max(0, Math.min(duration - visibleDuration, offset))
  }, [duration, visibleDuration])

  // Convert seconds → pixel x on the timeline
  const secToX = useCallback((sec) => {
    if (!timelineRef.current || !duration) return 0
    const w = timelineRef.current.clientWidth
    return ((sec - panOffset) / visibleDuration) * w
  }, [panOffset, visibleDuration])

  // Convert pixel x → seconds
  const xToSec = useCallback((x) => {
    if (!timelineRef.current || !duration) return 0
    const w = timelineRef.current.clientWidth
    return panOffset + (x / w) * visibleDuration
  }, [panOffset, visibleDuration])

  // Auto-pan to keep playhead visible during playback
  useEffect(() => {
    if (!playing) return
    const t = currentTime
    if (t < panOffset || t > panOffset + visibleDuration) {
      setPanOffset(clampPan(t - visibleDuration * 0.1))
    }
  }, [currentTime, playing, panOffset, visibleDuration, clampPan])

  const [videoSrc, setVideoSrc] = useState(null)

  function loadFile(file) {
    if (!file) return
    setLoadError('')
    setFileObj(null)
    setFilePath(null)
    setClips([])
    setExportResults([])
    setOutputDir(null)
    setInPoint(null)
    setOutPoint(null)
    setZoom(1)
    setPanOffset(0)
    setCurrentTime(0)
    setDuration(0)

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)

    const objUrl = URL.createObjectURL(file)
    objectUrlRef.current = objUrl
    setFileObj(file)
    setFileName(file.name.replace(/\.[^.]+$/, ''))
    setVideoSrc(objUrl)
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) loadFile(file)
  }

  function onFileInput(e) {
    const file = e.target.files[0]
    if (file) loadFile(file)
  }

  function togglePlay() {
    if (!videoRef.current) return
    if (videoRef.current.paused) {
      videoRef.current.play()
      setPlaying(true)
    } else {
      videoRef.current.pause()
      setPlaying(false)
    }
  }

  function changeRate(rate) {
    if (videoRef.current) videoRef.current.playbackRate = rate
    setPlaybackRate(rate)
  }

  function seekTo(sec) {
    if (!videoRef.current) return
    videoRef.current.currentTime = Math.max(0, Math.min(duration, sec))
    setCurrentTime(videoRef.current.currentTime)
  }

  function setIn() {
    setInPoint(currentTime)
    if (outPoint !== null && currentTime >= outPoint) setOutPoint(null)
  }

  function setOut() {
    setOutPoint(currentTime)
    if (inPoint !== null && currentTime <= inPoint) setInPoint(null)
  }

  function addClip() {
    if (inPoint == null || outPoint == null || inPoint >= outPoint) return
    setClips(prev => [...prev, {
      id: Date.now(),
      label: `Clip ${prev.length + 1}`,
      start: inPoint,
      end: outPoint,
    }])
    setInPoint(null)
    setOutPoint(null)
  }

  function removeClip(id) {
    setClips(prev => prev.filter(c => c.id !== id))
  }

  function updateClipLabel(id, label) {
    setClips(prev => prev.map(c => c.id === id ? { ...c, label } : c))
  }

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'Escape') { setMaximized(false); return }
      if (e.key === 'i' || e.key === 'I') setIn()
      if (e.key === 'o' || e.key === 'O') setOut()
      if (e.key === ' ') { e.preventDefault(); togglePlay() }
      if (e.key === 'ArrowLeft') seekTo(currentTime - 5)
      if (e.key === 'ArrowRight') seekTo(currentTime + 5)
      if (e.key === 'Enter') addClip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [currentTime, inPoint, outPoint, duration])

  // Timeline scroll-to-zoom
  function onTimelineWheel(e) {
    e.preventDefault()
    const rect = timelineRef.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseSec = xToSec(mouseX)

    const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2
    const newZoom = Math.max(1, Math.min(200, zoom * factor))
    const newVisible = duration / newZoom
    // Keep mouseSec under cursor
    const newPan = clampPan(mouseSec - (mouseX / rect.width) * newVisible)
    setZoom(newZoom)
    setPanOffset(newPan)
  }

  // Timeline drag-to-pan
  function onTimelineMouseDown(e) {
    if (e.button !== 0) return
    const startX = e.clientX
    const startPan = panOffset
    panDrag.current = { startX, startPan }

    function onMove(ev) {
      if (!panDrag.current || !timelineRef.current) return
      const dx = ev.clientX - panDrag.current.startX
      const w = timelineRef.current.clientWidth
      const delta = -(dx / w) * visibleDuration
      setPanOffset(clampPan(panDrag.current.startPan + delta))
    }
    function onUp() {
      panDrag.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // Click on timeline to seek
  function onTimelineClick(e) {
    if (panDrag.current) return
    const rect = timelineRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    seekTo(xToSec(x))
  }

  // Build timeline tick marks
  function buildTicks() {
    if (!duration) return []
    // Target ~8 ticks visible
    const rawInterval = visibleDuration / 8
    const intervals = [0.1, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600]
    const interval = intervals.find(i => i >= rawInterval) || 3600
    const ticks = []
    const start = Math.ceil(panOffset / interval) * interval
    for (let t = start; t <= panOffset + visibleDuration; t += interval) {
      ticks.push(t)
    }
    return ticks.map(t => ({ t, x: secToX(t), label: formatSecs(t) }))
  }

  async function exportAll() {
    if (!fileObj || clips.length === 0) return
    setExporting(true)
    setExportResults([])
    setOutputDir(null)

    try {
      // Upload the file to server first (with progress), then cut clips
      setUploading(true)
      setUploadProgress(0)

      const serverPath = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', `${API}/api/upload-video`)
        xhr.upload.onprogress = e => {
          if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100))
        }
        xhr.onload = () => {
          try {
            const d = JSON.parse(xhr.responseText)
            if (xhr.status !== 200) reject(new Error(d.error || 'Upload failed'))
            else resolve(d.filePath)
          } catch { reject(new Error('Invalid server response')) }
        }
        xhr.onerror = () => reject(new Error('Upload failed'))
        const form = new FormData()
        form.append('video', fileObj)
        xhr.send(form)
      })

      setUploading(false)
      setFilePath(serverPath)

      const res = await fetch(`${API}/api/export-clips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath: serverPath, clips: clips.map(c => ({ label: c.label, start: c.start, end: c.end })) }),
      })

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buf = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop()
        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const msg = JSON.parse(line)
            if (msg.done) {
              setOutputDir(msg.outputDir)
            } else {
              setExportResults(prev => [...prev, msg])
            }
          } catch {}
        }
      }
    } catch (err) {
      setUploading(false)
      console.error('Export error', err)
    } finally {
      setExporting(false)
    }
  }

  async function exportAsOne() {
    if (!fileObj || clips.length === 0) return
    setExportingOne(true)
    setOneClipResult(null)

    try {
      setUploading(true)
      setUploadProgress(0)

      const serverPath = filePath || await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', `${API}/api/upload-video`)
        xhr.upload.onprogress = e => {
          if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100))
        }
        xhr.onload = () => {
          try {
            const d = JSON.parse(xhr.responseText)
            if (xhr.status !== 200) reject(new Error(d.error || 'Upload failed'))
            else resolve(d.filePath)
          } catch { reject(new Error('Invalid server response')) }
        }
        xhr.onerror = () => reject(new Error('Upload failed'))
        const form = new FormData()
        form.append('video', fileObj)
        xhr.send(form)
      })

      setUploading(false)
      if (!filePath) setFilePath(serverPath)

      const res = await fetch(`${API}/api/export-one-clip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePath: serverPath,
          clips: clips.map(c => ({ start: c.start, end: c.end })),
          label: fileName || 'combined',
        }),
      })

      const data = await res.json()
      if (data.ok) {
        setOneClipResult({ ok: true, outFile: data.outFile, outputDir: data.outputDir })
        setOutputDir(data.outputDir)
      } else {
        setOneClipResult({ ok: false, error: data.error })
      }
    } catch (err) {
      setUploading(false)
      setOneClipResult({ ok: false, error: err.message })
    } finally {
      setExportingOne(false)
    }
  }

  const ticks = buildTicks()
  const playheadX = secToX(currentTime)
  const inX = inPoint != null ? secToX(inPoint) : null
  const outX = outPoint != null ? secToX(outPoint) : null
  const canAddClip = inPoint != null && outPoint != null && inPoint < outPoint

  // ── Render ──────────────────────────────────────────────────────────────────

  if (!fileObj) {
    return (
      <div
        className={`drop-zone${dragOver ? ' drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <div className="drop-zone-inner">
          {uploading ? (
            <>
              <div className="drop-icon">⏳</div>
              <p className="drop-title">Uploading… {uploadProgress}%</p>
              <div className="upload-bar"><div className="upload-bar-fill" style={{ width: `${uploadProgress}%` }} /></div>
              <p className="drop-sub">Large files may take a moment</p>
            </>
          ) : (
            <>
              <div className="drop-icon">🎬</div>
              <p className="drop-title">Drop a video file here</p>
              <p className="drop-sub">MP4 · MOV · MKV</p>
              <label className="btn-primary drop-browse">
                Browse…
                <input type="file" accept="video/*" style={{ display: 'none' }} onChange={onFileInput} />
              </label>
              {loadError && <p className="error">{loadError}</p>}
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`spot-exporter${maximized ? ' maximized' : ''}`}>
      {/* Video player */}
      <div className="player-wrapper">
        <video
          ref={videoRef}
          className="player-video"
          src={videoSrc}
          onLoadedMetadata={e => setDuration(e.target.duration)}
          onTimeUpdate={e => setCurrentTime(e.target.currentTime)}
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onRateChange={e => setPlaybackRate(e.target.playbackRate)}
        />
        <div className="player-overlay">
          <span className="player-filename">{fileName}</span>
          <div className="player-overlay-right">
            <button className="btn-ghost btn-sm" onClick={() => setMaximized(v => !v)} title={maximized ? 'Exit fullscreen' : 'Maximize'}>
              {maximized ? '⤓' : '⤢'}
            </button>
            <button className="btn-ghost btn-sm" onClick={() => { setFileObj(null); setFilePath(null); setClips([]); setMaximized(false) }}>
              Change file
            </button>
          </div>
        </div>
      </div>

      {/* Controls panel — bottom bar in maximized mode */}
      <div className="controls-panel">
        {/* Transport */}
        <div className="transport">
          <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime - 5)} title="←5s">⟨⟨</button>
          <button className="btn-primary transport-btn transport-play" onClick={togglePlay}>
            {playing ? '⏸' : '▶'}
          </button>
          <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime + 5)} title="+5s">⟩⟩</button>
          <span className="transport-time">{formatSecs(currentTime)}</span>
          <span className="transport-sep">/</span>
          <span className="transport-time transport-dur">{formatSecs(duration)}</span>

          <div className="speed-group">
            {[1, 1.5, 2, 3].map(r => (
              <button
                key={r}
                className={`speed-btn${playbackRate === r ? ' active' : ''}`}
                onClick={() => changeRate(r)}
              >
                {r === 1 ? '1×' : `${r}×`}
              </button>
            ))}
          </div>

          <div className="transport-spacer" />

          <button
            className={`marker-btn${inPoint != null ? ' set' : ''}`}
            onClick={setIn}
            title="Set In point (I)"
          >
            I {inPoint != null ? formatSecs(inPoint) : '—'}
          </button>
          <button
            className={`marker-btn${outPoint != null ? ' set' : ''}`}
            onClick={setOut}
            title="Set Out point (O)"
          >
            O {outPoint != null ? formatSecs(outPoint) : '—'}
          </button>
          <button
            className="btn-primary marker-add"
            disabled={!canAddClip}
            onClick={addClip}
            title="Add clip (Enter)"
          >
            + Add clip
          </button>
        </div>

        {/* Zoomable timeline */}
        <div
          className="timeline"
          ref={timelineRef}
          onWheel={onTimelineWheel}
          onMouseDown={onTimelineMouseDown}
          onClick={onTimelineClick}
        >
          {/* Clip regions */}
          {clips.map(clip => {
            const x1 = secToX(clip.start)
            const x2 = secToX(clip.end)
            if (x2 < 0 || x1 > (timelineRef.current?.clientWidth || 0)) return null
            return (
              <div
                key={clip.id}
                className="tl-clip"
                style={{ left: x1, width: Math.max(2, x2 - x1) }}
                title={clip.label}
              />
            )
          })}

          {/* In/Out selection */}
          {inX != null && outX != null && inX < outX && (
            <div className="tl-selection" style={{ left: inX, width: outX - inX }} />
          )}

          {/* In marker */}
          {inX != null && (
            <div className="tl-marker tl-in" style={{ left: inX }}>
              <div className="tl-marker-line" />
              <div className="tl-marker-flag in-flag">I</div>
            </div>
          )}

          {/* Out marker */}
          {outX != null && (
            <div className="tl-marker tl-out" style={{ left: outX }}>
              <div className="tl-marker-line" />
              <div className="tl-marker-flag out-flag">O</div>
            </div>
          )}

          {/* Tick marks */}
          {ticks.map(({ t, x, label }) => (
            <div key={t} className="tl-tick" style={{ left: x }}>
              <div className="tl-tick-line" />
              <span className="tl-tick-label">{label}</span>
            </div>
          ))}

          {/* Playhead */}
          <div className="tl-playhead" style={{ left: playheadX }}>
            <div className="tl-playhead-head" />
            <div className="tl-playhead-line" />
          </div>
        </div>

        <div className="tl-hint">
          Scroll to zoom · Drag to pan · <kbd>I</kbd> in · <kbd>O</kbd> out · <kbd>Space</kbd> play · <kbd>Enter</kbd> add clip
        </div>

        {/* Clip list */}
        {clips.length > 0 && (
          <div className="clip-list">
            <div className="clip-list-header">
              <span className="clip-list-title">{clips.length} clip{clips.length !== 1 ? 's' : ''}</span>
              {outputDir && (
                <span className="export-dir">Saved to: <code>{outputDir}</code></span>
              )}
            </div>
            {clips.map((clip, idx) => {
              const result = exportResults.find(r => r.index === idx)
              return (
                <div key={clip.id} className={`clip-row${result ? (result.ok ? ' exported' : ' export-err') : ''}`}>
                  <span className="clip-num">{idx + 1}</span>
                  <input
                    className="clip-label-input"
                    value={clip.label}
                    onChange={e => updateClipLabel(clip.id, e.target.value)}
                    placeholder="Label…"
                  />
                  <span className="clip-range">
                    {formatSecs(clip.start)} → {formatSecs(clip.end)}
                  </span>
                  <span className="clip-dur">
                    {formatSecs(clip.end - clip.start)}
                  </span>
                  {result && (
                    <span className="clip-status">{result.ok ? '✓' : '✗'}</span>
                  )}
                  <button className="clip-remove" onClick={() => removeClip(clip.id)} title="Remove">×</button>
                </div>
              )
            })}
            <div className="clip-actions">
              <button
                className="btn-primary export-btn"
                disabled={exporting || exportingOne || clips.length === 0}
                onClick={exportAll}
              >
                {uploading && !exportingOne
                  ? `Uploading… ${uploadProgress}%`
                  : exporting
                  ? `Exporting… ${exportResults.length}/${clips.length}`
                  : `Export ${clips.length} clip${clips.length !== 1 ? 's' : ''}`}
              </button>
              <button
                className="btn-ghost export-btn"
                disabled={exporting || exportingOne || clips.length === 0}
                onClick={exportAsOne}
              >
                {exportingOne
                  ? uploading ? `Uploading… ${uploadProgress}%` : 'Merging…'
                  : 'Export as one clip'}
              </button>
              {oneClipResult && (
                <span className={`clip-status${oneClipResult.ok ? '' : ' export-err'}`}>
                  {oneClipResult.ok ? `✓ Saved: ${oneClipResult.outFile}` : `✗ ${oneClipResult.error}`}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
