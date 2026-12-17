import { useState } from 'react'
import './App.css'
import YoutubeDownloader from './YoutubeDownloader'
import SpotExporter from './SpotExporter'
import MergeExporter from './MergeExporter'

const TOOLS = [
  {
    id: 'youtube',
    name: 'YouTube Downloader',
    description: 'Paste a YouTube URL, pick a format, and download.',
    icon: '▶',
    component: YoutubeDownloader,
  },
  {
    id: 'local',
    name: 'Video Extractor',
    description: 'Load a local video, mark in/out points, export clips.',
    icon: '✂',
    component: SpotExporter,
  },
  {
    id: 'merge',
    name: 'Merge Videos',
    description: 'Add multiple video files, reorder them, merge into one.',
    icon: '⊕',
    component: MergeExporter,
  },
]

export default function App() {
  const [activeTool, setActiveTool] = useState(null)

  const tool = TOOLS.find(t => t.id === activeTool)

  if (tool) {
    const ToolComponent = tool.component
    return (
      <div className={`app${tool.id === 'local' ? ' app-wide' : ''}`}>
        <div className={`container${tool.id === 'local' ? ' container-wide' : ''}`}>
          <header>
            <div className="header-row">
              <div className="header-back-group">
                <button className="btn-back" onClick={() => setActiveTool(null)}>
                  ← Video Tools
                </button>
                <h1>{tool.name}</h1>
              </div>
            </div>
          </header>
          <ToolComponent />
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <header className="hub-header">
          <h1 className="hub-title">Video Tools</h1>
          <p className="hub-sub">Three tools. No accounts. No uploads.</p>
        </header>

        <div className="tool-grid">
          {TOOLS.map(t => (
            <button key={t.id} className="tool-card" onClick={() => setActiveTool(t.id)}>
              <span className="tool-card-icon">{t.icon}</span>
              <span className="tool-card-name">{t.name}</span>
              <span className="tool-card-desc">{t.description}</span>
              <span className="tool-card-arrow">→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
