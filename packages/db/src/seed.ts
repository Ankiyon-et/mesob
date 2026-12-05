import path from 'node:path';
import { scryptSync, randomBytes } from 'node:crypto';
import { HelpResource } from '@bruh/contracts';
import { encryptForOrg, generateOrgKeyPair } from '@bruh/crypto';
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

function passwordHash(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 3_600_000);
}

type DemoEntry = Readonly<{
  createdAt: Date;
  title: string;
  description?: string;
  tags?: readonly string[];
}>;

type DemoReferral = Readonly<{
  caseCode: string;
  status: 'new' | 'opened' | 'contacted' | 'closed';
  createdAt: Date;
  notes?: string;
  entries: readonly DemoEntry[];
}>;

// Demo partner data for the referral flow. Requires DEMO_ORG_PUBLIC_JWK matching
// the passphrase-encrypted org-private-key.json produced by
// scripts/generate-org-key.mjs. Local development only — never in production.
async function seedDemoPartner() {
  const demoPublicJwk = process.env.DEMO_ORG_PUBLIC_JWK;
  if (!demoPublicJwk) return;

  const org = await db.organization.upsert({
    where: { id: 'demo-org' },
    update: { name: 'EWLA Addis Ababa Chapter', publicKeyJwk: demoPublicJwk },
    create: {
      id: 'demo-org',
      name: 'EWLA Addis Ababa Chapter',
      publicKeyJwk: demoPublicJwk,
      isVerified: true,
    },
  });

  const password = process.env.DEMO_ORG_PASSWORD ?? 'demo-password';
  const staff = await db.partnerUser.upsert({
    where: { email: 'demo@example.org' },
    update: {},
    create: {
      orgId: org.id,
      email: 'demo@example.org',
      passwordHash: passwordHash(password),
      role: 'staff',
    },
  });
  const coordinator = await db.partnerUser.upsert({
    where: { email: 'hanna.girma@ewla-addis.example.org' },
    update: {},
    create: {
      orgId: org.id,
      email: 'hanna.girma@ewla-addis.example.org',
      passwordHash: passwordHash(password),
      role: 'coordinator',
    },
  });

  // A second verified org so the survivor's org picker shows a real list.
  // Only the public key is stored; no private key exists for it in the demo.
  const awsadPair = await generateOrgKeyPair();
  const awsadPublicJwk = JSON.stringify(
    await globalThis.crypto.subtle.exportKey('jwk', awsadPair.publicKey),
  );
  await db.organization.upsert({
    where: { id: 'awsad-intake' },
    update: {},
    create: {
      id: 'awsad-intake',
      name: 'AWSAD Safe House Intake Desk',
      publicKeyJwk: awsadPublicJwk,
      isVerified: true,
    },
  });
  await db.resource.updateMany({
    where: { id: 'awsad-shelter-addis', orgId: null },
    data: { orgId: 'awsad-intake' },
  });

  const referrals: readonly DemoReferral[] = [
    {
      caseCode: 'K7M2QX',
      status: 'new',
      createdAt: hoursAgo(2),
      entries: [
        {
          createdAt: hoursAgo(5),
          title: 'Argument at home when I came back late',
          description:
            'He shouted and pushed me against the wall when I returned from my aunt’s place around 8pm. My daughter was in the next room and heard everything.',
          tags: ['physical', 'emotional'],
        },
      ],
    },
    {
      caseCode: 'P4N8RD',
      status: 'new',
      createdAt: hoursAgo(26),
      entries: [
        {
          createdAt: hoursAgo(30),
          title: 'He took my salary again',
          description:
            'He emptied my Telebirr wallet while I was in the shower. This is the third month in a row he has taken everything.',
          tags: ['economic'],
        },
        {
          createdAt: hoursAgo(28),
          title: 'Threatened to send our photos to my family',
          description:
            'He said he will share private photos with my parents and my workplace if I do not stop arguing about the money.',
          tags: ['online', 'emotional'],
        },
      ],
    },
    {
      caseCode: 'W9JT3C',
      status: 'opened',
      createdAt: hoursAgo(72),
      entries: [
        {
          createdAt: hoursAgo(96),
          title: 'Followed near Merkato bus station',
          description:
            'A man followed me from the minibus stop on Tuesday evening and grabbed my arm near the stalls. I pulled away and ran into a shop. I think he knows where I work.',
          tags: ['physical', 'sexual'],
        },
      ],
    },
    {
      caseCode: 'Z6HB2M',
      status: 'contacted',
      createdAt: hoursAgo(150),
      notes:
        'Survivor called the office line and quoted the case code — verified. Intake appointment scheduled for Monday 10:00. Assigned to Hanna.',
      entries: [
        {
          createdAt: hoursAgo(180),
          title: 'Beating after I asked about money',
          description:
            'He hit me with his belt when I asked where my savings went. Bruises on my back and upper arm.',
          tags: ['physical', 'economic'],
        },
        {
          createdAt: hoursAgo(170),
          title: 'He broke my phone',
          description:
            'He smashed my phone against the floor so I could not call my sister. I am writing this from a borrowed phone.',
          tags: ['physical', 'economic'],
        },
      ],
    },
    {
      caseCode: 'Q8VF4N',
      status: 'closed',
      createdAt: hoursAgo(290),
      notes:
        'Referred to shelter partner and legal aid. Safety plan completed with survivor. Case closed.',
      entries: [
        {
          createdAt: hoursAgo(400),
          title: 'Pattern of control over the last year',
          description:
            'He checks my phone every evening, decides who I can visit, and takes my ID card when he leaves the house.',
          tags: ['emotional', 'economic'],
        },
        {
          createdAt: hoursAgo(340),
          title: 'Locked in the house for two days',
          description:
            'He took the key and locked me inside over the weekend after I told him I wanted to visit my mother in Adama.',
          tags: ['physical', 'emotional'],
        },
      ],
    },
  ];

  const progression = [
    { status: 'opened', actor: staff },
    { status: 'contacted', actor: coordinator },
    { status: 'closed', actor: coordinator },
  ] as const;

  let created = 0;
  for (const item of referrals) {
    const existing = await db.referral.findUnique({ where: { caseCode: item.caseCode } });
    if (existing) continue;

    const payload = { sharedAt: item.createdAt.toISOString(), entries: item.entries };
    const encrypted = await encryptForOrg(
      demoPublicJwk,
      new TextEncoder().encode(JSON.stringify(payload)),
    );
    const referral = await db.referral.create({
      data: {
        orgId: org.id,
        caseCode: item.caseCode,
        ephemeralPublicKey: encrypted.ephemeralPublicKey,
        iv: encrypted.iv,
        ciphertext: encrypted.ciphertext,
        status: item.status,
        notes: item.notes ?? '',
        createdAt: item.createdAt,
      },
    });

    let step = 1;
    const reached = progression.findIndex((p) => p.status === item.status);
    for (const { status, actor } of progression.slice(0, reached + 1)) {
      await db.auditLog.create({
        data: {
          actorId: actor.id,
          action: `referral.${status}`,
          targetId: referral.id,
          createdAt: new Date(item.createdAt.getTime() + step * 3_600_000),
        },
      });
      step += 3;
    }
    if (item.notes) {
      await db.auditLog.create({
        data: {
          actorId: coordinator.id,
          action: 'referral.note',
          targetId: referral.id,
          createdAt: new Date(item.createdAt.getTime() + step * 3_600_000),
        },
      });
    }
    created += 1;
  }

  process.stdout.write(
    `seeded demo org + ${created} referral(s) + staff users (skipped ${referrals.length - created} existing)\n`,
  );
}

async function main() {
  const repoRoot = path.resolve(process.cwd(), '../..');
  const resources = readYamlFiles(path.join(repoRoot, 'data/resources'), (value) =>
    validateResource(value),
  );
  const knowledge = readYamlFiles(path.join(repoRoot, 'data/knowledge'), validateKnowledge);

  const seedable = resources.filter((resource) => Boolean(resource.lastVerifiedDate));
  if (seedable.length !== resources.length) {
    process.stdout.write(`skipping ${resources.length - seedable.length} unverified resource(s)\n`);
  }
  for (const resource of seedable) {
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

  await seedDemoPartner();

  process.stdout.write(
    `seeded ${seedable.length} resource(s) and ${knowledge.length} knowledge snippet(s)\n`,
  );
}

main().finally(async () => {
  await db.$disconnect();
});
