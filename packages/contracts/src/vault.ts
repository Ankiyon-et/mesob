import { z } from 'zod';

export const EncryptedEnvelope = z.object({
  id: z.string().uuid(),
  version: z.literal(1),
  kind: z.enum(['incident', 'safetyPlan', 'ally', 'media']),
  createdAt: z.string().datetime(),
  iv: z.string().min(1),
  ciphertext: z.string().min(1),
  chainHash: z.string().regex(/^[a-f0-9]{64}$/),
  prevId: z.string().uuid().nullable(),
});
export type EncryptedEnvelope = z.infer<typeof EncryptedEnvelope>;

export const IncidentPayload = z.object({
  title: z.string().max(120),
  description: z.string().max(10_000),
  occurredAt: z
    .string()
    .refine((value) => new Date(value).getTime() <= Date.now(), {
      message: 'occurredAt must not be in the future',
    })
    .optional(),
  occurredAtApproximate: z.boolean().optional(),
  location: z.string().max(200).optional(),
  mediaIds: z.array(z.string().uuid()).default([]),
  tags: z
    .array(z.enum(['physical', 'sexual', 'emotional', 'economic', 'online', 'other']))
    .default([]),
  plaintextSha256: z.string().regex(/^[a-f0-9]{64}$/),
});
export type IncidentPayload = z.infer<typeof IncidentPayload>;
