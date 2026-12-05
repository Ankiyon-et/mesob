import { latestChainHead, verifyIntegrity, type VaultEntry } from '../../vault';
import { formatDate } from '@/shared/lib/format-date';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export type SummaryLabels = Readonly<{
  title: string;
  entry: string;
  date: string;
  hash: string;
  integrityOk: string;
  integrityFailed: string;
  chainHead: string;
  footer: string;
}>;

export type SummaryMediaItem = Readonly<{ url: string; kind: 'image' | 'audio' }>;
export type SummaryMedia = ReadonlyMap<string, readonly SummaryMediaItem[]>;

/** Builds a printable HTML document of the selected entries in the given language. */
export async function buildSummaryHtml(
  entries: readonly VaultEntry[],
  locale: string,
  labels: SummaryLabels,
  media?: SummaryMedia,
): Promise<string> {
  const integrity = await verifyIntegrity();
  const chainHead = await latestChainHead();
  const integrityText =
    integrity.chainOk && integrity.payloadsOk ? labels.integrityOk : labels.integrityFailed;

  const sections = entries
    .map((entry) => {
      const { payload } = entry;
      const mediaHtml = (media?.get(entry.entryId) ?? [])
        .map((item) =>
          item.kind === 'image'
            ? `<p><img src="${item.url}" style="max-width:100%;border-radius:8px;" alt=""/></p>`
            : `<p><audio controls src="${item.url}"></audio></p>`,
        )
        .join('\n');
      return `<section>
  <h2>${escapeHtml(payload.title || labels.entry)}</h2>
  <p class="meta">${escapeHtml(labels.date)}: ${escapeHtml(formatDate(locale, entry.createdAt))}</p>
  ${payload.occurredAt ? `<p class="meta">${escapeHtml(formatDate(locale, payload.occurredAt))}${payload.occurredAtApproximate ? ' (~)' : ''}</p>` : ''}
  <p>${escapeHtml(payload.description).replaceAll('\n', '<br/>')}</p>
  ${mediaHtml}
  <p class="hash">${escapeHtml(labels.hash)}: ${escapeHtml(payload.plaintextSha256)}</p>
  <p class="meta">${escapeHtml(labels.date)} (UTC): ${escapeHtml(entry.createdAt)}</p>
</section>`;
    })
    .join('\n<hr/>\n');

  return `<!doctype html>
<html lang="${escapeHtml(locale)}">
<head>
<meta charset="utf-8"/>
<title>${escapeHtml(labels.title)}</title>
<style>
  body { font-family: 'Noto Sans', 'Noto Sans Ethiopic', sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; color: #111; }
  h1 { font-size: 1.4rem; }
  h2 { font-size: 1.1rem; margin-bottom: 0.2rem; }
  .meta { color: #555; font-size: 0.85rem; margin: 0.1rem 0; }
  .hash { font-family: monospace; font-size: 0.7rem; word-break: break-all; color: #555; }
  footer { margin-top: 2rem; color: #555; font-size: 0.8rem; }
  hr { margin: 1.5rem 0; border: none; border-top: 1px solid #ccc; }
</style>
</head>
<body>
<h1>${escapeHtml(labels.title)}</h1>
<p class="meta">${escapeHtml(integrityText)}</p>
${chainHead ? `<p class="hash">${escapeHtml(labels.chainHead)}: ${escapeHtml(chainHead)}</p>` : ''}
${sections}
<footer>${escapeHtml(labels.footer)}</footer>
</body>
</html>`;
}

/** Opens the summary in a print window; returns false if the popup was blocked. */
export function printSummary(html: string): boolean {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return false;
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  return true;
}
