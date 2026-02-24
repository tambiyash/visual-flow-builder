import { Plus, Copy, Download, Settings2 } from 'lucide-react'

interface TopbarProps {
  onAddNode: () => void
  onCopyJson: () => void
  onDownloadJson: () => void
}

export function Topbar({ onAddNode, onCopyJson, onDownloadJson }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="logo-area">
          <Settings2 className="logo-icon" />
          <h1>Visual Flow</h1>
        </div>
        <div className="topbar-divider" />
        <div className="topbar-meta">
          <span className="flow-name">New Flow</span>
          <span className="flow-status">Draft</span>
        </div>
      </div>
      <div className="topbar-actions">
        <button className="btn-secondary" onClick={onAddNode}>
          <Plus size={16} /> Add Node
        </button>
        <div className="topbar-divider" />
        <button className="btn-icon" onClick={onCopyJson} title="Copy JSON">
          <Copy size={16} />
        </button>
        <button className="btn-icon" onClick={onDownloadJson} title="Download JSON">
          <Download size={16} />
        </button>
        <button className="btn-primary">Publish</button>
      </div>
    </header>
  )
}
