import { FileJson, Info, Upload } from 'lucide-react'
import { useRef } from 'react'

interface SidebarProps {
  jsonPreview: string
  validation: {
    errors: string[]
    warnings: string[]
    nodeErrors: Map<string, string[]>
  }
  importText: string
  setImportText: (text: string) => void
  onImport: () => void
  importError: string | null
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void
}

export function Sidebar({
  jsonPreview,
  validation,
  importText,
  setImportText,
  onImport,
  importError,
  onFileUpload,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="section-header">
          <FileJson size={16} />
          <h2>JSON Preview</h2>
        </div>
        <div className="json-container">
          <pre>{jsonPreview}</pre>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="section-header">
          <Info size={16} />
          <h2>Validation</h2>
        </div>
        <div className="validation-list">
          {validation.errors.length === 0 && validation.warnings.length === 0 && (
            <div className="status-ok">Flow is valid and ready.</div>
          )}
          
          {/* Global Errors (non-node specific) */}
          {validation.errors.filter(err => !err.includes('Node ID') && !err.includes('Description')).map((err, i) => (
            <div key={i} className="status-error">{err}</div>
          ))}
          
          {validation.warnings.map((warn, i) => (
            <div key={i} className="status-warning">{warn}</div>
          ))}
        </div>
      </div>

      <div className="sidebar-section import-section">
        <div className="section-header">
          <Upload size={16} />
          <h2>Import Flow</h2>
        </div>
        <div className="import-controls">
          <textarea 
            placeholder="Paste JSON here..." 
            value={importText}
            onChange={e => setImportText(e.target.value)}
          />
          <div className="import-actions">
            <button className="btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} /> Upload File
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept=".json"
              onChange={onFileUpload}
            />
            <button className="btn-primary btn-sm" onClick={onImport}>Import</button>
          </div>
          {importError && <div className="status-error mt-2">{importError}</div>}
        </div>
      </div>
    </aside>
  )
}
