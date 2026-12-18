import { z } from 'zod'

// MessageConfiguration.cs: Content en fazla 2000 karakter.
export const MESSAGE_MAX_LENGTH = 2000

export const messageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Mesaj boş olamaz.')
    .max(MESSAGE_MAX_LENGTH, `Mesaj en fazla ${MESSAGE_MAX_LENGTH} karakter olabilir.`),
})
export type MessageInput = z.infer<typeof messageSchema>
