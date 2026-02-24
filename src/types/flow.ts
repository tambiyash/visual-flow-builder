import { z } from 'zod'
import { nodeSchema, edgeSchema } from '../schemas/flow'

export type FlowNodeData = z.infer<typeof nodeSchema> & {
  hasError?: boolean
}

export type FlowEdgeData = z.infer<typeof edgeSchema> & {
  parameters?: Record<string, string>
}

export interface FlowSchema {
  start_node_id: string | null
  nodes: Array<{
    id: string
    name: string
    description: string
    position: { x: number; y: number }
    edges: Array<{
      to_node_id: string
      condition: string
      parameters?: Record<string, string>
    }>
  }>
}
