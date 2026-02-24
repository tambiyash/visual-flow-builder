import { z } from 'zod'

export const nodeSchema = z.object({
  id: z.string().min(1, 'Node ID is required'),
  name: z.string().optional(),
  description: z.string().min(1, 'Description is required'),
  isStart: z.boolean().optional(),
})

export const edgeSchema = z.object({
  condition: z.string().min(1, 'Transition condition is required'),
})
