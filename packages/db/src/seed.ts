import path from 'node:path';
import { HelpResource } from '@bruh/contracts';
import { db } from './client';
import { readYamlFiles } from './yaml-data';

type ResourceSeed = ReturnType<typeof HelpResource.parse> & { slug: string };

function validateResource(value: unknown): ResourceSeed {
  const parsed = HelpResource.parse(value);
  const slug =
    typeof value === 'object' && value !== null && 'slug' in value && typeof value.slug === 'string'
      ? value.slug
      : parsed.id;
  return { ...parsed, slug };
}

type KnowledgeSeed = Readonly<{
  id: string;
  locale: string;
  question: string;
  answer: string;
  resourceIds: string[];
  tags: string[];
}>;

function validateKnowledge(value: unknown): KnowledgeSeed {
  const item = value as KnowledgeSeed;
  if (!item.id || !item.locale || !item.question || !item.answer) {
    throw new Error('knowledge entries require id, locale, question, and answer');
  }
  return { ...item, resourceIds: item.resourceIds ?? [], tags: item.tags ?? [] };
}

async function main() {
  const repoRoot = path.resolve(process.cwd(), '../..');
  const resources = readYamlFiles(path.join(repoRoot, 'data/resources'), (value) =>
    validateResource(value),
  );
  const knowledge = readYamlFiles(path.join(repoRoot, 'data/knowledge'), validateKnowledge);

  for (const resource of resources) {
    await db.resource.upsert({
      where: { id: resource.id },
      update: {
        slug: resource.slug,
        category: resource.category,
        region: resource.region,
        phones: resource.phones,
        servicesOffered: resource.servicesOffered,
        isFree: resource.isFree,
        acceptsReferrals: resource.acceptsReferrals,
        verifiedBy: resource.verifiedBy,
        lastVerifiedDate: new Date(`${resource.lastVerifiedDate}T00:00:00.000Z`),
      },
      create: {
        id: resource.id,
        slug: resource.slug,
        category: resource.category,
        region: resource.region,
        phones: resource.phones,
        servicesOffered: resource.servicesOffered,
        isFree: resource.isFree,
        acceptsReferrals: resource.acceptsReferrals,
        verifiedBy: resource.verifiedBy,
        lastVerifiedDate: new Date(`${resource.lastVerifiedDate}T00:00:00.000Z`),
      },
    });

    for (const locale of ['en', 'am', 'om'] as const) {
      await db.resourceTranslation.upsert({
        where: { resourceId_locale: { resourceId: resource.id, locale } },
        update: {
          name: resource.name[locale],
          description: resource.description[locale],
          hours: resource.hours[locale],
        },
        create: {
          resourceId: resource.id,
          locale,
          name: resource.name[locale],
          description: resource.description[locale],
          hours: resource.hours[locale],
        },
      });
    }
  }

  for (const item of knowledge) {
    await db.knowledgeSnippet.upsert({
      where: { id: item.id },
      update: {
        locale: item.locale,
        question: item.question,
        answer: item.answer,
        resourceIds: item.resourceIds,
        tags: item.tags,
      },
      create: item,
    });
  }

  process.stdout.write(
    `seeded ${resources.length} resource(s) and ${knowledge.length} knowledge snippet(s)\n`,
  );
}

main().finally(async () => {
  await db.$disconnect();
});
