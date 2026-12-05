import { z } from 'zod';

export const ReferralStatus = z.enum(['new', 'opened', 'contacted', 'closed']);
export type ReferralStatus = z.infer<typeof ReferralStatus>;

export const EncryptedReferral = z.object({
  orgId: z.string().min(1),
  caseCode: z.string().min(8).max(80),
  ephemeralPublicKey: z.string().min(1),
  iv: z.string().min(1),
  ciphertext: z.string().min(1),
  status: ReferralStatus.default('new'),
  createdAt: z.string().datetime(),
});
export type EncryptedReferral = z.infer<typeof EncryptedReferral>;

export const CreateReferralRequest = EncryptedReferral.omit({
  status: true,
  createdAt: true,
});
export type CreateReferralRequest = z.infer<typeof CreateReferralRequest>;
