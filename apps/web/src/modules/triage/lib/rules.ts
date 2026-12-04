import type { HelpResource } from '@bruh/contracts';

export type TriageAnswers = Readonly<{
  safeNow: boolean;
  need: 'emergency' | 'legal' | 'medical' | 'shelter' | 'someone-to-talk-to';
  region?: string;
}>;

export type TriageResult = Readonly<{
  urgent: boolean;
  resources: readonly HelpResource[];
}>;

const needCategories: Record<TriageAnswers['need'], readonly string[]> = {
  emergency: ['emergency', 'police'],
  legal: ['legal'],
  medical: ['medical'],
  shelter: ['shelter'],
  'someone-to-talk-to': ['hotline', 'psychosocial', 'legal'],
};

export function triageResources(
  answers: TriageAnswers,
  allResources: readonly HelpResource[],
): TriageResult {
  const verified = allResources.filter((resource) => Boolean(resource.lastVerifiedDate));
  const matchesRegion = (resource: HelpResource) =>
    !answers.region || resource.region === 'national' || resource.region === answers.region;
  const pick = (categories: readonly string[]) =>
    verified.filter(
      (resource) => categories.includes(resource.category) && matchesRegion(resource),
    );

  if (!answers.safeNow) {
    const emergency = pick(['emergency', 'police']);
    return { urgent: true, resources: emergency.slice(0, 2) };
  }

  const primary = pick(needCategories[answers.need]).slice(0, 3);
  const medical = pick(['medical']).filter(
    (resource) => !primary.some((item) => item.id === resource.id),
  );
  const resources =
    answers.need === 'medical' || answers.need === 'emergency'
      ? primary
      : [...primary, ...medical].slice(0, 3);
  return { urgent: false, resources };
}
