import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { AssistRequest, AssistResponse, HelpResource, TranscribeResponse } from '../src/index';

const schemas = {
  'assist-request': AssistRequest,
  'assist-response': AssistResponse,
  'help-resource': HelpResource,
  'transcribe-response': TranscribeResponse,
} as const;

async function main() {
  const outputDir = path.resolve(process.cwd(), '../../services/ai/schemas');
  await mkdir(outputDir, { recursive: true });

  for (const [name, schema] of Object.entries(schemas)) {
    const jsonSchema = z.toJSONSchema(schema);
    await writeFile(
      path.join(outputDir, `${name}.schema.json`),
      `${JSON.stringify(jsonSchema, null, 2)}\n`,
      'utf8',
    );
  }

  process.stdout.write(`exported ${Object.keys(schemas).length} JSON schema(s) to ${outputDir}\n`);
}

await main();
