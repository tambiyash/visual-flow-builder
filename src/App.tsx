import { useCallback, useMemo, useRef, useState } from 'react'
import {
  applyEdgeChanges,
  applyNodeChanges,
  addEdge,
  Background,
  Controls,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  ReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { Topbar } from './components/Topbar'
import { Sidebar } from './components/Sidebar'
import { FlowNode } from './components/FlowNode'
import { NodeOverlay } from './components/NodeOverlay'
import { EdgeOverlay } from './components/EdgeOverlay'
import type { FlowNodeData, FlowEdgeData, FlowSchema } from './types/flow'
import './App.css'

const INITIAL_INTERNAL_ID = 'node_1'
const INITIAL_USER_ID = 'node_1'
const INITIAL_NODE_NAME = 'Node 1'

const initialNodes: Node<FlowNodeData>[] = [
  {
    id: INITIAL_INTERNAL_ID,
    type: 'flowNode',
    position: { x: 250, y: 150 },
    data: {
      id: INITIAL_USER_ID,
      name: INITIAL_NODE_NAME,
      description: 'Starting point of the flow',
      isStart: true,
    },
  },
]

const initialEdges: Edge<FlowEdgeData>[] = []

const nodeTypes = { flowNode: FlowNode }

function App() {
  const [nodes, setNodes] = useState<Node<FlowNodeData>[]>(initialNodes)
  const [edges, setEdges] = useState<Edge<FlowEdgeData>[]>(initialEdges)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const [startNodeInternalId, setStartNodeInternalId] = useState<string | null>(INITIAL_INTERNAL_ID)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState<string | null>(null)
  const [bannerMessage, setBannerMessage] = useState<string | null>(null)
  
  const nodeCounterRef = useRef(2)
  const edgeCounterRef = useRef(1)

  const nextNodeIds = useCallback(() => {
    const internalId = `internal_${nodeCounterRef.current}`
    const userId = `node_${nodeCounterRef.current}`
    const name = `Node ${nodeCounterRef.current}`
    nodeCounterRef.current += 1
    return { internalId, userId, name }
  }, [])

  const nextEdgeId = useCallback(() => {
    const id = `edge_${edgeCounterRef.current}`
    edgeCounterRef.current += 1
    return id
  }, [])

  const nodeById = useMemo(() => {
    return new Map(nodes.map((node) => [node.id, node]))
  }, [nodes])

  const edgeById = useMemo(() => {
    return new Map(edges.map((edge) => [edge.id, edge]))
  }, [edges])

  const validation = useMemo(() => {
    const errors: string[] = []
    const warnings: string[] = []
    const nodeErrors = new Map<string, string[]>()
    const userIdCounts = new Map<string, number>()

    const addNodeError = (internalId: string, message: string) => {
      const existing = nodeErrors.get(internalId) ?? []
      if (!existing.includes(message)) {
        existing.push(message)
        nodeErrors.set(internalId, existing)
      }
    }

    nodes.forEach((node) => {
      const trimmedUserId = node.data.id.trim()
      if (!trimmedUserId) {
        addNodeError(node.id, 'Node ID is required.')
      } else {
        userIdCounts.set(trimmedUserId, (userIdCounts.get(trimmedUserId) ?? 0) + 1)
      }

      if (!node.data.description.trim()) {
        addNodeError(node.id, 'Description is required.')
      }
    })

    userIdCounts.forEach((count, userId) => {
      if (count > 1) {
        errors.push(`Duplicate node ID found: "${userId}".`)
        nodes
          .filter((node) => node.data.id === userId)
          .forEach((node) => addNodeError(node.id, 'Node ID must be unique.'))
      }
    })

    if (!startNodeInternalId || !nodeById.has(startNodeInternalId)) {
      errors.push('A valid start node must be selected.')
    }

    edges.forEach((edge) => {
      if (!nodeById.has(edge.target)) {
        errors.push(`Edge points to a missing target node.`)
      }
      if (!edge.data?.condition?.trim()) {
        errors.push(`Transition condition missing on edge from ${nodeById.get(edge.source)?.data.id || edge.source} to ${nodeById.get(edge.target)?.data.id || edge.target}.`)
      }
    })

    if (startNodeInternalId && nodeById.has(startNodeInternalId)) {
      const visited = new Set<string>()
      const queue = [startNodeInternalId]
      visited.add(startNodeInternalId)

      while (queue.length > 0) {
        const current = queue.shift()
        if (!current) continue

        edges
          .filter((edge) => edge.source === current)
          .forEach((edge) => {
            if (!visited.has(edge.target) && nodeById.has(edge.target)) {
              visited.add(edge.target)
              queue.push(edge.target)
            }
          })
      }

      const disconnected = nodes
        .filter((node) => !visited.has(node.id))
        .map((node) => node.data.id || node.id)
      
      if (disconnected.length > 0) {
        warnings.push(`Disconnected nodes: ${disconnected.join(', ')}`)
      }
    }

    return { errors, warnings, nodeErrors }
  }, [edges, nodeById, nodes, startNodeInternalId])

  const nodesForRender = useMemo(() => {
    return nodes.map((node) => ({
      ...node,
      type: 'flowNode',
      data: {
        ...node.data,
        isStart: node.id === startNodeInternalId,
        hasError: Boolean(validation.nodeErrors.get(node.id)?.length),
      },
    }))
  }, [nodes, startNodeInternalId, validation.nodeErrors])

  const selectedNode = selectedNodeId ? nodeById.get(selectedNodeId) : undefined
  const selectedEdge = selectedEdgeId ? edgeById.get(selectedEdgeId) : undefined

  const flowSchema: FlowSchema = useMemo(() => {
    return {
      start_node_id: startNodeInternalId ? nodeById.get(startNodeInternalId)?.data.id || null : null,
      nodes: nodes.map((node) => ({
        id: node.data.id,
        name: node.data.name ?? '',
        description: node.data.description,
        position: node.position,
        edges: edges
          .filter((edge) => edge.source === node.id)
          .map((edge) => ({
            to_node_id: nodeById.get(edge.target)?.data.id || edge.target,
            condition: edge.data?.condition ?? '',
            parameters: edge.data?.parameters,
          })),
      })),
    }
  }, [edges, nodeById, nodes, startNodeInternalId])

  const jsonPreview = useMemo(() => {
    return JSON.stringify(flowSchema, null, 2)
  }, [flowSchema])

  const onNodesChange = useCallback((changes: NodeChange<Node<FlowNodeData>>[]) => {
    setNodes((currentNodes) => applyNodeChanges(changes, currentNodes))
  }, [])

  const onEdgesChange = useCallback((changes: EdgeChange<Edge<FlowEdgeData>>[]) => {
    setEdges((currentEdges) => applyEdgeChanges(changes, currentEdges))
  }, [])

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return

      setEdges((currentEdges) =>
        addEdge(
          {
            id: nextEdgeId(),
            source: connection.source,
            target: connection.target,
            type: 'smoothstep',
            label: 'Condition',
            data: { condition: 'Condition' },
          },
          currentEdges,
        ),
      )
    },
    [nextEdgeId],
  )

  const addNode = useCallback(() => {
    const { internalId, userId, name } = nextNodeIds()
    const count = nodes.length
    const newNode: Node<FlowNodeData> = {
      id: internalId,
      type: 'flowNode',
      position: { x: 100 + count * 50, y: 100 + count * 50 },
      data: {
        id: userId,
        name,
        description: '',
      },
    }
    setNodes((currentNodes) => [...currentNodes, newNode])
    setSelectedNodeId(internalId)
    setSelectedEdgeId(null)
    if (!startNodeInternalId) setStartNodeInternalId(internalId)
  }, [nextNodeIds, nodes.length, startNodeInternalId])

  const removeSelected = useCallback(() => {
    if (selectedNodeId) {
      setNodes((currentNodes) => currentNodes.filter((node) => node.id !== selectedNodeId))
      setEdges((currentEdges) => currentEdges.filter(
        (edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId
      ))
      if (startNodeInternalId === selectedNodeId) setStartNodeInternalId(null)
      setSelectedNodeId(null)
    } else if (selectedEdgeId) {
      setEdges((currentEdges) => currentEdges.filter((edge) => edge.id !== selectedEdgeId))
      setSelectedEdgeId(null)
    }
  }, [selectedNodeId, selectedEdgeId, startNodeInternalId])

  const renameNode = useCallback(
    (internalId: string, newUserId: string) => {
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === internalId
            ? { ...node, data: { ...node.data, id: newUserId } }
            : node
        )
      )
    },
    [],
  )

  const updateNodeData = useCallback(
    (internalId: string, data: Partial<FlowNodeData>) => {
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === internalId
            ? { ...node, data: { ...node.data, ...data } }
            : node
        )
      )
    },
    [],
  )

  const updateEdgeData = useCallback(
    (edgeId: string, data: Partial<FlowEdgeData>) => {
      setEdges((currentEdges) =>
        currentEdges.map((edge) =>
          edge.id === edgeId
            ? { ...edge, label: data.condition ?? edge.label, data: { ...edge.data, ...data } as FlowEdgeData }
            : edge
        )
      )
    },
    [],
  )

  const copyJson = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(jsonPreview)
      setBannerMessage('JSON copied to clipboard.')
      setTimeout(() => setBannerMessage(null), 3000)
    } catch {
      setBannerMessage('Clipboard copy failed.')
    }
  }, [jsonPreview])

  const downloadJson = useCallback(() => {
    const blob = new Blob([jsonPreview], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'visual-flow.json'
    link.click()
    URL.revokeObjectURL(url)
    setBannerMessage('JSON downloaded.')
    setTimeout(() => setBannerMessage(null), 3000)
  }, [jsonPreview])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      setImportText(text)
    }
    reader.readAsText(file)
  }

  const importJson = useCallback(() => {
    setImportError(null)
    try {
      const parsed = JSON.parse(importText) as FlowSchema
      if (!parsed || !Array.isArray(parsed.nodes)) {
        throw new Error('Invalid schema: "nodes" must be an array.')
      }

      const userIdToInternal = new Map<string, string>()
      parsed.nodes.forEach((node, index) => {
        userIdToInternal.set(node.id, `imported_${index}_${Date.now()}`)
      })

      const importedNodes: Node<FlowNodeData>[] = parsed.nodes.map((node, index) => ({
        id: userIdToInternal.get(node.id)!,
        type: 'flowNode',
        position: node.position || {
          x: 150 + (index % 4) * 250,
          y: 150 + Math.floor(index / 4) * 150,
        },
        data: {
          id: node.id,
          name: node.name ?? node.id,
          description: node.description ?? '',
        },
      }))

      const importedEdges: Edge<FlowEdgeData>[] = parsed.nodes.flatMap((node) =>
        (node.edges ?? []).map((edge) => ({
          id: nextEdgeId(),
          source: userIdToInternal.get(node.id)!,
          target: userIdToInternal.get(edge.to_node_id) || edge.to_node_id,
          type: 'smoothstep',
          label: edge.condition,
          data: {
            condition: edge.condition,
            parameters: edge.parameters,
          },
        })),
      )

      setNodes(importedNodes)
      setEdges(importedEdges)
      setStartNodeInternalId(parsed.start_node_id ? userIdToInternal.get(parsed.start_node_id) || null : null)
      setSelectedNodeId(null)
      setSelectedEdgeId(null)
      setBannerMessage('Flow imported successfully.')
      setTimeout(() => setBannerMessage(null), 3000)
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Could not parse JSON.')
    }
  }, [importText, nextEdgeId])

  return (
    <div className="app-shell">
      <Topbar 
        onAddNode={addNode} 
        onCopyJson={copyJson} 
        onDownloadJson={downloadJson} 
      />

      {bannerMessage && <div className="banner">{bannerMessage}</div>}

      <main className="workspace">
        <section className="canvas-container">
          <ReactFlow
            nodes={nodesForRender}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => {
              setSelectedNodeId(node.id)
              setSelectedEdgeId(null)
            }}
            onEdgeClick={(_, edge) => {
              setSelectedEdgeId(edge.id)
              setSelectedNodeId(null)
            }}
            onPaneClick={() => {
              setSelectedNodeId(null)
              setSelectedEdgeId(null)
            }}
            onNodesDelete={(deleted) => {
              const ids = new Set(deleted.map(n => n.id))
              if (selectedNodeId && ids.has(selectedNodeId)) setSelectedNodeId(null)
              if (startNodeInternalId && ids.has(startNodeInternalId)) setStartNodeInternalId(null)
            }}
            fitView
            deleteKeyCode={['Backspace', 'Delete']}
          >
            <Controls position="bottom-left" className="flow-controls" />
            <Background color="#e2e8f0" gap={20} />
          </ReactFlow>

          {selectedNode && (
            <NodeOverlay
              selectedNode={selectedNode}
              isStartNode={startNodeInternalId === selectedNode.id}
              onRename={renameNode}
              onUpdateData={updateNodeData}
              onToggleStart={(id, isStart) => setStartNodeInternalId(isStart ? id : null)}
              onDelete={removeSelected}
              onClose={() => setSelectedNodeId(null)}
              externalErrors={validation.nodeErrors.get(selectedNode.id) || []}
            />
          )}

          {selectedEdge && (
            <EdgeOverlay
              selectedEdge={selectedEdge}
              sourceUserId={nodeById.get(selectedEdge.source)?.data.id || selectedEdge.source}
              targetUserId={nodeById.get(selectedEdge.target)?.data.id || selectedEdge.target}
              onUpdateData={updateEdgeData}
              onDelete={removeSelected}
              onClose={() => setSelectedEdgeId(null)}
            />
          )}
        </section>

        <Sidebar
          jsonPreview={jsonPreview}
          validation={validation}
          importText={importText}
          setImportText={setImportText}
          onImport={importJson}
          importError={importError}
          onFileUpload={handleFileUpload}
        />
      </main>
    </div>
  )
}

export default App
