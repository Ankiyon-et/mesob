import { z } from 'zod';
import { LocalizedString } from './locale';

export const ResourceCategory = z.enum([
  'emergency',
  'police',
  'legal',
  'shelter',
  'medical',
  'psychosocial',
  'hotline',
]);
export type ResourceCategory = z.infer<typeof ResourceCategory>;

export const HelpResource = z.object({
  id: z.string().min(1),
  name: LocalizedString,
  description: LocalizedString,
  category: ResourceCategory,
  phones: z.array(z.string().min(1)).min(1),
  region: z.string().min(1),
  hours: LocalizedString,
  servicesOffered: z.array(z.string().min(1)),
  isFree: z.boolean(),
  acceptsReferrals: z.boolean().default(false),
  publicKey: z.string().optional(),
  verifiedBy: z.string().min(1),
  lastVerifiedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});
export type HelpResource = z.infer<typeof HelpResource>;
