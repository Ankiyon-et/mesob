"""Register all am/om leaf keys of given namespaces in _review.json as machine-assisted drafts.

Usage: python scripts/register-review.py vault access disguise
"""
import json
import sys

REVIEW_PATH = 'packages/i18n/messages/_review.json'
REASON = 'Machine-assisted draft; requires native-speaker review'


def walk(prefix, obj, keys):
    for k, v in obj.items():
        if isinstance(v, dict):
            walk(f'{prefix}.{k}', v, keys)
        else:
            keys.append(f'{prefix}.{k}')


def main():
    review = json.load(open(REVIEW_PATH, encoding='utf-8'))
    drafts = review['drafts']
    existing = {(d['locale'], d['key']) for d in drafts}
    added = 0
    for namespace in sys.argv[1:]:
        keys = []
        data = json.load(open(f'packages/i18n/messages/en/{namespace}.json', encoding='utf-8'))
        walk(namespace, data, keys)
        for loc in ('am', 'om'):
            for key in keys:
                if (loc, key) not in existing:
                    drafts.append({'locale': loc, 'key': key, 'reason': REASON})
                    added += 1
    drafts.sort(key=lambda d: (d['locale'], d['key']))
    review['drafts'] = drafts
    json.dump(review, open(REVIEW_PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    open(REVIEW_PATH, 'a', encoding='utf-8').write('\n')
    print(f'added {added}, total {len(drafts)}')


if __name__ == '__main__':
    main()
