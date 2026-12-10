import { z } from 'zod'

// Runtime validation of imported projects and saved scenes (Isoflow uses
// Zod the same way). Schemas are lenient (passthrough + defaults) so older
// scene files keep loading; structurally broken data is rejected.
const fieldSchema = z.object({ k: z.string(), v: z.string() }).passthrough()
export const itemSchema = z.object({
  id: z.string(), type: z.string(), name: z.string().default(''),
  x: z.number(), y: z.number(), size: z.number(),
  rotation: z.number().default(0), opacity: z.number().default(1),
  color: z.string().default('#6c7cff'), anim: z.string().default('none'), duration: z.number().default(2.4),
  src: z.string().optional(), mirrored: z.boolean().optional(), followCam: z.boolean().optional(), bw: z.number().optional(), bs: z.string().optional(), label: z.string().optional(),
  notes: z.string().optional(), fields: z.array(fieldSchema).optional()
}).passthrough()
export const connectorSchema = z.object({
  id: z.string(), from: z.string(), to: z.string(),
  color: z.string().default('#8c9bff'), width: z.number().default(2.5), dashed: z.boolean().default(false),
  label: z.string().optional(), style: z.enum(['elbow', 'curve', 'auto']).optional(), flow: z.boolean().optional()
}).passthrough()
export const viewSchema = z.object({ id: z.string(), name: z.string(), items: z.array(itemSchema), connectors: z.array(connectorSchema) }).passthrough()
export const projectSchema = z.object({ views: z.array(viewSchema).min(1), activeViewId: z.string() }).passthrough()
export const itemArraySchema = z.array(itemSchema)
export const connectorArraySchema = z.array(connectorSchema)
