import { useForm } from '@tanstack/react-form'
import { Trash2, X, AlertCircle } from 'lucide-react'
import { nodeSchema } from '../schemas/flow'
import type { FlowNodeData } from '../types/flow'
import { cn } from '../utils/cn'
import { useEffect } from 'react'

interface NodeOverlayProps {
  selectedNode: { id: string; data: FlowNodeData }
  isStartNode: boolean
  onRename: (internalId: string, newUserId: string) => void
  onUpdateData: (internalId: string, data: Partial<FlowNodeData>) => void
  onToggleStart: (internalId: string, isStart: boolean) => void
  onDelete: () => void
  onClose: () => void
  externalErrors: string[]
}

export function NodeOverlay({
  selectedNode,
  isStartNode,
  onRename,
  onUpdateData,
  onToggleStart,
  onDelete,
  onClose,
  externalErrors,
}: NodeOverlayProps) {
  const form = useForm({
    defaultValues: {
      id: selectedNode.data.id,
      name: selectedNode.data.name ?? '',
      description: selectedNode.data.description,
      isStart: isStartNode,
    },
    onSubmit: async () => {},
  })

  useEffect(() => {
    form.reset({
      id: selectedNode.data.id,
      name: selectedNode.data.name ?? '',
      description: selectedNode.data.description,
      isStart: isStartNode,
    })
  }, [selectedNode.id, isStartNode, form, selectedNode.data.description, selectedNode.data.id, selectedNode.data.name])

  return (
    <div className="selection-overlay">
      <div className="overlay-header">
        <div className="overlay-title">Node Settings</div>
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
        <div className="node-editor-compact">
          <div className="editor-row">
            <form.Field
              name="id"
              validators={{
                onChange: nodeSchema.shape.id,
              }}
            >
              {(field) => (
                <div className="input-group">
                  <label>Node ID</label>
                  <input
                    className={cn((field.state.meta.errors.length > 0 || externalErrors.some(e => e.includes('ID'))) && "input-error")}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      field.handleChange(e.target.value)
                      onRename(selectedNode.id, e.target.value)
                    }}
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="name">
              {(field) => (
                <div className="input-group">
                  <label>Display Name</label>
                  <input
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      field.handleChange(e.target.value)
                      onUpdateData(selectedNode.id, { name: e.target.value })
                    }}
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="isStart">
              {(field) => (
                <div className="input-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={field.state.value}
                      onChange={(e) => {
                        field.handleChange(e.target.checked)
                        onToggleStart(selectedNode.id, e.target.checked)
                      }}
                    />
                    Start Node
                  </label>
                </div>
              )}
            </form.Field>
          </div>

          <div className="editor-row">
            <form.Field
              name="description"
              validators={{
                onChange: nodeSchema.shape.description,
              }}
            >
              {(field) => (
                <div className="input-group full-width">
                  <label>Description</label>
                  <input
                    className={cn((field.state.meta.errors.length > 0 || externalErrors.some(e => e.includes('Description'))) && "input-error")}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      field.handleChange(e.target.value)
                      onUpdateData(selectedNode.id, { description: e.target.value })
                    }}
                    placeholder="Enter node description..."
                  />
                </div>
              )}
            </form.Field>
          </div>

          <form.Subscribe selector={(state) => [state.fieldMeta]}>
            {([fieldMeta]) => {
              const idErrors = fieldMeta.id?.errors || []
              const descErrors = fieldMeta.description?.errors || []
              const allErrors = [...externalErrors, ...idErrors, ...descErrors]
              
              if (allErrors.length === 0) return null

              return (
                <div className="overlay-errors">
                  {allErrors.map((err, i) => (
                    <div key={i} className="error-item">
                      <AlertCircle size={12} />
                      {err?.toString()}
                    </div>
                  ))}
                </div>
              )
            }}
          </form.Subscribe>
        </div>
      </div>
    </div>
  )
}
