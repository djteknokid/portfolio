"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import "./video-tools.css";

const SpotExporter = dynamic(() => import("./SpotExporter"), { ssr: false });
const MergeExporter = dynamic(() => import("./MergeExporter"), { ssr: false });

const TOOLS = [
  {
    id: "local",
    name: "Video Extractor",
    description: "Load a local video, mark in/out points, export clips.",
    icon: "✂",
    component: SpotExporter,
  },
  {
    id: "merge",
    name: "Merge Videos",
    description: "Add multiple video files, reorder them, merge into one.",
    icon: "⊕",
    component: MergeExporter,
  },
];

export default function VideoToolsPage() {
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const tool = TOOLS.find((t) => t.id === activeTool);

  if (tool) {
    const ToolComponent = tool.component;
    return (
      <div className={`app${tool.id === "local" ? " app-wide" : ""}`}>
        <div className={`container${tool.id === "local" ? " container-wide" : ""}`}>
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
    );
  }

  return (
    <div className="app">
      <div className="container">
        <header className="hub-header">
          <h1 className="hub-title">Video Tools</h1>
          <p className="hub-sub">Two tools. No accounts. No uploads. Runs in your browser.</p>
        </header>
        <div className="tool-grid">
          {TOOLS.map((t) => (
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
  );
}
