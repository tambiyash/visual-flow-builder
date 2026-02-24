import { useForm } from '@tanstack/react-form'
import { Trash2, X, ChevronRight } from 'lucide-react'
import { edgeSchema } from '../schemas/flow'
import type { FlowEdgeData } from '../types/flow'
import { useEffect } from 'react'

interface EdgeOverlayProps {
  selectedEdge: { id: string; source: string; target: string; data?: FlowEdgeData }
  sourceUserId: string
  targetUserId: string
  onUpdateData: (id: string, data: Partial<FlowEdgeData>) => void
  onDelete: () => void
  onClose: () => void
}

export function EdgeOverlay({
  selectedEdge,
  sourceUserId,
  targetUserId,
  onUpdateData,
  onDelete,
  onClose,
}: EdgeOverlayProps) {
  const form = useForm({
    defaultValues: {
      condition: selectedEdge.data?.condition ?? '',
    },
    onSubmit: async () => {},
  })

  useEffect(() => {
    form.reset({
      condition: selectedEdge.data?.condition ?? '',
    })
  }, [selectedEdge.id, form, selectedEdge.data?.condition])

  return (
    <div className="selection-overlay">
      <div className="overlay-header">
        <div className="overlay-title">Transition Settings</div>
        <div className="overlay-actions">
          <button className="btn-icon-danger" onClick={onDelete} title="Delete">
            <Trash2 size={16} />
          </button>
          <button className="btn-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </div>
      
      <div className="overlay-content">
        <div className="edge-editor-compact">
          <div className="editor-row">
            <div className="edge-info">
              <div className="edge-path">
                <span className="node-pill">{sourceUserId}</span>
                <ChevronRight size={14} className="path-arrow" />
                <span className="node-pill">{targetUserId}</span>
              </div>
            </div>
            <form.Field
              name="condition"
              validators={{
                onChange: edgeSchema.shape.condition,
              }}
            >
              {(field) => (
                <div className="input-group flex-1">
                  <label>Transition Condition</label>
                  <input
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      field.handleChange(e.target.value)
                      onUpdateData(selectedEdge.id, { condition: e.target.value })
                    }}
                  />
                </div>
              )}
            </form.Field>
          </div>
        </div>
      </div>
    </div>
  )
}
