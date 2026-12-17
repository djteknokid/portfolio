import { useState, useRef, useCallback } from 'react'

const API = 'http://localhost:3002'

const FORMAT_ICONS = { mp4: '🎬', mp3: '🎵' }

function formatBytes(bytes) {
  if (!bytes) return null
  if (bytes > 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`
  return `${(bytes / 1024 / 1024).toFixed(0)} MB`
}

function formatSecs(s) {
  s = Math.round(s)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${m}:${String(sec).padStart(2, '0')}`
}

function RangeSlider({ duration, start, end, onChange }) {
  const trackRef = useRef(null)
  const dragging = useRef(null)

  const pct = v => (v / duration) * 100

  function getPos(e) {
    const rect = trackRef.current.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  }

  const onMouseDown = useCallback((handle, e) => {
    e.preventDefault()
    dragging.current = handle

    function onMove(ev) {
      const pos = getPos(ev)
      const val = Math.round(pos * duration)
      if (dragging.current === 'start') {
        onChange(Math.min(val, end - 1), end)
      } else {
        onChange(start, Math.max(val, start + 1))
      }
    }

    function onUp() {
      dragging.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('touchmove', onMove)
    window.addEventListener('touchend', onUp)
  }, [duration, start, end, onChange])

  const leftPct = pct(start)
  const rightPct = pct(end)

  return (
    <div className="range-slider">
      <div className="range-times">
        <span className="range-time-label">{formatSecs(start)}</span>
        <span className="range-time-label range-time-end">{formatSecs(end)}</span>
      </div>
      <div className="range-track" ref={trackRef}>
        <div className="range-fill-bg" />
        <div className="range-fill" style={{ left: `${leftPct}%`, width: `${rightPct - leftPct}%` }} />
        <div className="range-thumb" style={{ left: `${leftPct}%` }} onMouseDown={e => onMouseDown('start', e)} onTouchStart={e => onMouseDown('start', e)} />
        <div className="range-thumb" style={{ left: `${rightPct}%` }} onMouseDown={e => onMouseDown('end', e)} onTouchStart={e => onMouseDown('end', e)} />
      </div>
      <div className="range-duration">
        <span>0:00</span>
        <span>{formatSecs(duration)}</span>
      </div>
    </div>
  )
}

export default function YoutubeDownloader() {
  const [url, setUrl] = useState('')
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedFormat, setSelectedFormat] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const [rangeStart, setRangeStart] = useState(0)
  const [rangeEnd, setRangeEnd] = useState(0)
  const [trimEnabled, setTrimEnabled] = useState(false)

  async function fetchInfo(e) {
    e.preventDefault()
    if (!url.trim()) return
    setLoading(true)
    setError('')
    setInfo(null)
    setSelectedFormat(null)
    setTrimEnabled(false)

    let tStart = 0
    try {
      const parsed = new URL(url)
      const t = parsed.searchParams.get('t')
      if (t) tStart = parseInt(t, 10) || 0
    } catch {}

    try {
      const res = await fetch(`${API}/api/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to fetch video info')
      const dur = data.durationSeconds || 0
      setRangeStart(tStart)
      setRangeEnd(dur)
      if (tStart > 0) setTrimEnabled(true)
      setInfo(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function download() {
    if (!selectedFormat) return
    setDownloading(true)
    setError('')
    try {
      const params = new URLSearchParams({ url, formatId: selectedFormat.formatId })
      const dur = info?.durationSeconds || 0
      if (trimEnabled && dur > 0) {
        if (rangeStart > 0) params.set('startTime', rangeStart)
        if (rangeEnd < dur) params.set('endTime', rangeEnd)
      }
      const res = await fetch(`${API}/api/download?${params}`)
      if (!res.ok) throw new Error('Download failed')
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${(info?.title || 'download').slice(0, 60)}.${selectedFormat.ext}`
      a.click()
      URL.revokeObjectURL(a.href)
    } catch (err) {
      setError(err.message)
    } finally {
      setDownloading(false)
    }
  }

  const dur = info?.durationSeconds || 0
  const isTrimmed = trimEnabled && dur > 0 && (rangeStart > 0 || rangeEnd < dur)

  return (
    <div className="tool-view">
      <form onSubmit={fetchInfo} className="url-form">
        <input
          type="text"
          placeholder="https://youtube.com/watch?v=..."
          value={url}
          onChange={e => setUrl(e.target.value)}
          className="url-input"
        />
        <button type="submit" disabled={loading || !url.trim()} className="btn-primary">
          {loading ? 'Fetching…' : 'Get Video'}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {info && dur > 0 && (
        <div className="trim-section">
          <div className="trim-header">
            <span className="trim-title">Trim clip</span>
            <button
              className={`trim-toggle${trimEnabled ? ' active' : ''}`}
              onClick={() => {
                if (!trimEnabled) { setRangeStart(0); setRangeEnd(dur) }
                setTrimEnabled(v => !v)
              }}
            >
              {trimEnabled ? 'On' : 'Off'}
            </button>
          </div>
          {trimEnabled && (
            <RangeSlider duration={dur} start={rangeStart} end={rangeEnd} onChange={(s, e) => { setRangeStart(s); setRangeEnd(e) }} />
          )}
        </div>
      )}

      {info && (
        <div className="video-card">
          <div className="video-info">
            {info.thumbnail && <img src={info.thumbnail} alt="thumbnail" className="thumbnail" />}
            <div className="video-meta">
              <h2>{info.title}</h2>
              <div className="meta-row">
                {info.channel && <span>{info.channel}</span>}
                {info.duration && <span className="dot-sep">{info.duration}</span>}
              </div>
            </div>
          </div>

          <div className="format-grid" style={{ gridTemplateColumns: `repeat(${(info.formats ?? []).length}, 1fr)` }}>
            {(info.formats ?? []).map(fmt => (
              <button
                key={fmt.formatId}
                className={`format-btn${selectedFormat?.formatId === fmt.formatId ? ' selected' : ''}`}
                onClick={() => setSelectedFormat(fmt)}
              >
                <span className="format-icon">{FORMAT_ICONS[fmt.ext] ?? '📄'}</span>
                <span className="format-label">{fmt.label}</span>
                <span className="format-sub">
                  {fmt.ext.toUpperCase()}{formatBytes(fmt.filesize) ? ` · ${formatBytes(fmt.filesize)}` : ''}
                </span>
              </button>
            ))}
          </div>

          <button className="btn-download" disabled={!selectedFormat || downloading} onClick={download}>
            {downloading ? (
              <span className="spinner-row"><span className="spinner" />Downloading…</span>
            ) : selectedFormat ? (
              isTrimmed
                ? `Download ${formatSecs(rangeStart)} – ${formatSecs(rangeEnd)}`
                : `Download ${selectedFormat.label} ${selectedFormat.ext.toUpperCase()}`
            ) : 'Select a format above'}
          </button>
        </div>
      )}
    </div>
  )
}
