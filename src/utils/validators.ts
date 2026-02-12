import { z } from 'zod';

// Schema para nombre de proyecto
export const projectNameSchema = z.string().regex(/^[a-zA-Z0-9_-]+$/, 'Nombre inválido: solo letras, números, guión y guion bajo');

// Schema para rutas de archivo (sanitización básica)
export const filePathSchema = z.string().refine((val) => !val.includes('..'), { message: 'Ruta inválida: no se permite path traversal' });

// Schema para NexusConfig (ejemplo básico, expandir según DOC-003)
export const nexusConfigSchema = z.object({
  name: projectNameSchema,
  description: z.string().optional(),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, 'Versión semántica inválida'),
  uuid: z.string().uuid(),
});