import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import { Info, Play, Settings2 } from 'lucide-react'
import { cn } from '../utils/cn'
import type { FlowNodeData } from '../types/flow'

export function FlowNode({ data, selected }: NodeProps<Node<FlowNodeData>>) {
  return (
    <div className={cn(
      "flow-node",
      selected && "flow-node-selected",
      data.hasError && "flow-node-error"
    )}>
      <Handle type="target" position={Position.Left} className="flow-handle" />
      {data.isStart && (
        <div className="start-indicator">
          <Play size={10} fill="currentColor" />
          <span>START</span>
        </div>
      )}
      <div className="flow-node-header">
        <span className="node-icon">
          {data.isStart ? <Settings2 size={14} /> : <Info size={14} />}
        </span>
        <div className="flow-node-title">{data.name || 'Untitled'}</div>
      </div>
      <div className="flow-node-body">
        {data.description || 'No description'}
      </div>
      <Handle type="source" position={Position.Right} className="flow-handle" />
    </div>
  )
}
