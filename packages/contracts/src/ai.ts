import { z } from 'zod';
import { LOCALES } from './locale';

export const AssistRequest = z.object({
  query: z.string().min(1).max(500),
  language: z.enum(LOCALES),
});
export type AssistRequest = z.infer<typeof AssistRequest>;

export const AssistResponse = z.object({
  answer: z.string(),
  recommendedResourceIds: z.array(z.string()),
  isEmergency: z.boolean(),
  disclaimer: z.string(),
  source: z.enum(['server', 'offline-fallback']),
});
export type AssistResponse = z.infer<typeof AssistResponse>;

export const TranscribeResponse = z.object({
  transcript: z.string(),
  structuredDraft: z.object({
    date: z.string().optional(),
    location: z.string().optional(),
    summary: z.string(),
  }),
});
export type TranscribeResponse = z.infer<typeof TranscribeResponse>;
