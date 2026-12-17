import { useState, useRef } from 'react'

const API = 'http://localhost:3002'

function formatSecs(s) {
  if (!s || isNaN(s)) return '0:00'
  s = Math.max(0, s)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${m}:${String(sec).padStart(2, '0')}`
}

function formatBytes(b) {
  if (!b) return ''
  if (b > 1024 ** 3) return `${(b / 1024 ** 3).toFixed(1)} GB`
  if (b > 1024 ** 2) return `${(b / 1024 ** 2).toFixed(0)} MB`
  return `${(b / 1024).toFixed(0)} KB`
}

export default function MergeExporter() {
  const [videos, setVideos] = useState([])   // { id, file, name, duration, objectUrl }
  const [dragOver, setDragOver] = useState(false)
  const [merging, setMerging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({}) // id → 0–100
  const [result, setResult] = useState(null)
  const [outputName, setOutputName] = useState('merged')

  // Drag-to-reorder state
  const dragItem = useRef(null)
  const dragOver_ = useRef(null)

  function addFiles(files) {
    const videoFiles = Array.from(files).filter(f => f.type.startsWith('video/'))
    if (!videoFiles.length) return
    const newEntries = videoFiles.map(f => ({
      id: `${Date.now()}-${Math.random()}`,
      file: f,
      name: f.name.replace(/\.[^.]+$/, ''),
      duration: null,
      objectUrl: URL.createObjectURL(f),
      size: f.size,
    }))
    setVideos(prev => [...prev, ...newEntries])
    // Probe durations
    newEntries.forEach(entry => probeDuration(entry))
  }

  function probeDuration(entry) {
    const vid = document.createElement('video')
    vid.preload = 'metadata'
    vid.src = entry.objectUrl
    vid.onloadedmetadata = () => {
      setVideos(prev => prev.map(v => v.id === entry.id ? { ...v, duration: vid.duration } : v))
    }
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }

  function onFileInput(e) {
    addFiles(e.target.files)
    e.target.value = ''
  }

  function removeVideo(id) {
    setVideos(prev => {
      const v = prev.find(x => x.id === id)
      if (v) URL.revokeObjectURL(v.objectUrl)
      return prev.filter(x => x.id !== id)
    })
  }

  // Drag-to-reorder handlers
  function onDragStart(e, idx) {
    dragItem.current = idx
    e.dataTransfer.effectAllowed = 'move'
  }

  function onDragEnter(idx) {
    dragOver_.current = idx
    setVideos(prev => {
      if (dragItem.current === null || dragItem.current === idx) return prev
      const next = [...prev]
      const [moved] = next.splice(dragItem.current, 1)
      next.splice(idx, 0, moved)
      dragItem.current = idx
      return next
    })
  }

  function onDragEnd() {
    dragItem.current = null
    dragOver_.current = null
  }

  async function mergeAll() {
    if (videos.length < 1) return
    setMerging(true)
    setResult(null)

    try {
      // Upload all files, collect server paths
      const serverPaths = await Promise.all(videos.map(v => uploadOne(v)))

      const res = await fetch(`${API}/api/merge-videos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePaths: serverPaths,
          label: outputName.trim() || 'merged',
        }),
      })

      const data = await res.json()
      if (data.ok) {
        setResult({ ok: true, outFile: data.outFile, outputDir: data.outputDir })
      } else {
        setResult({ ok: false, error: data.error })
      }
    } catch (err) {
      setResult({ ok: false, error: err.message })
    } finally {
      setMerging(false)
    }
  }

  function uploadOne(entry) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', `${API}/api/upload-video`)
      xhr.upload.onprogress = e => {
        if (e.lengthComputable) {
          setUploadProgress(prev => ({ ...prev, [entry.id]: Math.round((e.loaded / e.total) * 100) }))
        }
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
      form.append('video', entry.file)
      xhr.send(form)
    })
  }

  const totalDuration = videos.reduce((sum, v) => sum + (v.duration || 0), 0)

  return (
    <div className="merge-exporter">
      {/* Drop zone for adding more files */}
      <div
        className={`merge-dropzone${dragOver ? ' drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <span className="merge-drop-icon">+</span>
        <span className="merge-drop-label">Drop videos here or</span>
        <label className="btn-ghost btn-sm merge-browse">
          Browse…
          <input type="file" accept="video/*" multiple style={{ display: 'none' }} onChange={onFileInput} />
        </label>
      </div>

      {/* Video list */}
      {videos.length > 0 && (
        <>
          <div className="merge-list">
            <div className="merge-list-header">
              <span className="merge-list-title">
                {videos.length} video{videos.length !== 1 ? 's' : ''}
                {totalDuration > 0 && <span className="merge-total-dur"> · {formatSecs(totalDuration)} total</span>}
              </span>
              <span className="merge-hint">Drag to reorder</span>
            </div>

            {videos.map((v, idx) => {
              const prog = uploadProgress[v.id]
              const uploading = merging && prog != null && prog < 100
              return (
                <div
                  key={v.id}
                  className="merge-row"
                  draggable
                  onDragStart={e => onDragStart(e, idx)}
                  onDragEnter={() => onDragEnter(idx)}
                  onDragEnd={onDragEnd}
                  onDragOver={e => e.preventDefault()}
                >
                  <span className="merge-handle">⠿</span>
                  <span className="merge-num">{idx + 1}</span>
                  <span className="merge-name">{v.name}</span>
                  <span className="merge-meta">
                    {v.duration != null && formatSecs(v.duration)}
                    {v.size ? ` · ${formatBytes(v.size)}` : ''}
                  </span>
                  {merging && (
                    <span className="merge-prog">
                      {prog == null ? '…' : prog < 100 ? `${prog}%` : '✓'}
                    </span>
                  )}
                  {!merging && (
                    <button className="clip-remove" onClick={() => removeVideo(v.id)} title="Remove">×</button>
                  )}
                </div>
              )
            })}
          </div>

          <div className="merge-actions">
            <input
              className="merge-name-input"
              value={outputName}
              onChange={e => setOutputName(e.target.value)}
              placeholder="Output filename…"
            />
            <button
              className="btn-primary export-btn"
              disabled={merging || videos.length === 0}
              onClick={mergeAll}
            >
              {merging ? 'Merging…' : `Merge ${videos.length} video${videos.length !== 1 ? 's' : ''}`}
            </button>
          </div>

          {result && (
            <div className={`merge-result${result.ok ? '' : ' merge-result-err'}`}>
              {result.ok
                ? <>✓ Saved to <code>{result.outFile}</code></>
                : <>✗ {result.error}</>}
            </div>
          )}
        </>
      )}

      {videos.length === 0 && (
        <div className="merge-empty">
          <p>Add two or more video files to merge them into one.</p>
          <p className="merge-empty-sub">Order them by dragging rows. All files are joined in sequence without re-encoding.</p>
        </div>
      )}
    </div>
  )
}
