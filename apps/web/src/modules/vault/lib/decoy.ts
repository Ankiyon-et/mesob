import type { Locale } from '@bruh/i18n';
import { addEntry, listEntries } from './repo';

type DecoyEntry = Readonly<{ title: string; description: string }>;

const decoyContent: Record<Locale, DecoyEntry[]> = {
  en: [
    { title: 'Market list', description: 'Tomatoes, onions, lentils, cooking oil, bread.' },
    {
      title: 'Edir contribution',
      description: '200 birr due on Sunday. Ask Almaz about the receipt.',
    },
    {
      title: 'Ideas for mom\u2019s birthday',
      description: 'Nice scarf, or the grey sweater she liked.',
    },
    {
      title: 'English words to practice',
      description: 'Appointment, receipt, Wednesday, neighbor.',
    },
  ],
  am: [
    { title: 'የገበያ ዝርዝር', description: 'ቲማቲም፣ ሽንኩርት፣ ምስር፣ የማደሪያ ዘይት፣ ዳቦ።' },
    { title: 'የእድር መዋጮ', description: '200 ብር እሁድ ይከፈላል። ደረሰኝ አልማዝን ጠይቂኝ።' },
    { title: 'ለእናቴ ልደት ሀሳቦች', description: 'ጥሩ መሸምበብ ወይም የወደደችው ግምጃማ ሹራብ።' },
    { title: 'የምለማመዳቸው የእንግሊዝኛ ቃላት', description: 'Appointment, receipt, Wednesday, neighbor.' },
  ],
  om: [
    { title: 'Tarree gabaa', description: 'Timaatima, qullaawwa, misira, zayitaa, buddeena.' },
    {
      title: 'Gumaacha iddii',
      description: 'Qarshii 200 Dilbata kaffalu qaba. Rasaasii Alimaaz gaafadhu.',
    },
    {
      title: 'Yaada ayyaana dhaloota haadha',
      description: 'Simaanaa bareedaa yookin shurraaba isheen jaallattu.',
    },
    {
      title: 'Jecha Afaan Ingliizii shaaku',
      description: 'Appointment, receipt, Wednesday, neighbor.',
    },
  ],
};

/**
 * Populates the in-memory decoy vault with harmless entries. Memory-only by design:
 * nothing is ever written to IndexedDB in decoy mode.
 */
export async function seedDecoyEntries(locale: Locale): Promise<void> {
  if ((await listEntries()).length > 0) return;
  for (const entry of decoyContent[locale].slice(0, 4)) {
    await addEntry({
      title: entry.title,
      description: entry.description,
      tags: [],
    });
  }
}
