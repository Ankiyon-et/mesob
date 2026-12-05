# Fills the Bruh Enat hackathon slide template with project content.
# Usage: python scripts/fill-deck.py <screenshot.png> <output.pptx>
import copy
import sys
from pptx import Presentation
from pptx.util import Emu, Inches
from PIL import Image

TEMPLATE = 'Bruh Enat Slide Template.pptx'


def set_lines(shape, lines):
    """Replace a text frame's content, cloning the first paragraph's formatting."""
    if isinstance(lines, str):
        lines = [lines]
    tf = shape.text_frame
    first = tf.paragraphs[0]._p
    # drop all paragraphs, then re-add clones of the first with new text
    for p in list(tf.paragraphs[1:]):
        p._p.getparent().remove(p._p)
    base = tf.paragraphs[0]
    # keep first run formatting
    for run in base.runs[1:]:
        run._r.getparent().remove(run._r)
    base.runs[0].text = lines[0]
    proto = copy.deepcopy(base._p)
    for extra in lines[1:]:
        newp = copy.deepcopy(proto)
        # wipe all runs except first, set its text
        runs = newp.findall(
            '{http://schemas.openxmlformats.org/drawingml/2006/main}r'
        )
        for r in runs[1:]:
            newp.remove(r)
        if runs:
            runs[0].find(
                '{http://schemas.openxmlformats.org/drawingml/2006/main}t'
            ).text = extra
        base._p.getparent().append(newp)


def by_id(slide, shape_id):
    for sh in slide.shapes:
        if sh.shape_id == shape_id:
            return sh
    raise KeyError(shape_id)


def main():
    screenshot, out = sys.argv[1], sys.argv[2]
    prs = Presentation(TEMPLATE)

    # ---- slide 0: title ----
    s = prs.slides[0]
    set_lines(s.placeholders[0], 'Mesob — Hidden Helper')
    set_lines(
        s.placeholders[1],
        'A disguised, encrypted vault that lets survivors of gender-based violence in Ethiopia '
        'safely document abuse and reach verified help — even when someone else checks the phone.',
    )
    set_lines(by_id(s, 72), 'Mesob')
    set_lines(by_id(s, 75), 'Her Safety, Our Innovation — digital safety & privacy for survivors')
    set_lines(
        by_id(s, 78),
        [
            'Tsion Teklay — Fullstack',
            'Tewobsta Seyoum — Fullstack',
            'Martha Tegegne — QA',
        ],
    )

    # ---- slide 1: problem ----
    s = prs.slides[1]
    set_lines(
        by_id(s, 90),
        'Survivors of intimate-partner violence in Ethiopia who need evidence and support — but '
        'whose phones are often checked or controlled by the abuser. From our testing: a woman '
        'could not keep a notes app because her partner read her phone every evening.',
    )
    set_lines(
        by_id(s, 95),
        'A survivor on a low-end Android phone who may be watched while she uses it. Secondary '
        'users: helpline and NGO staff who receive and act on her referral.',
    )
    set_lines(
        by_id(s, 100),
        'EDHS 2016: about 1 in 4 ever-married women in Ethiopia report physical or sexual partner '
        'violence — and only around a quarter of survivors ever seek help.',
    )

    # ---- slide 2: solution ----
    s = prs.slides[2]
    card = by_id(s, 112)
    hint = by_id(s, 113)
    set_lines(hint, '')
    if screenshot:
        img = Image.open(screenshot)
        ratio = img.height / img.width
        w = min(card.width, int(card.height / ratio))
        h = int(w * ratio)
        left = card.left + (card.width - w) // 2
        top = card.top + (card.height - h) // 2
        s.shapes.add_picture(screenshot, left, top, w, h)
    set_lines(by_id(s, 117), 'Disguised entry')
    set_lines(
        by_id(s, 118),
        'Opens as an ordinary expense tracker; her PIN quietly unlocks the vault underneath.',
    )
    set_lines(by_id(s, 122), 'Encrypted evidence vault')
    set_lines(
        by_id(s, 123),
        'Text, photo and audio entries are encrypted on her device; a hash chain flags tampering.',
    )
    set_lines(by_id(s, 127), 'Duress PIN & safe referral')
    set_lines(
        by_id(s, 128),
        'A duress PIN shows a decoy vault under coercion; she can send selected entries, '
        'end-to-end encrypted, to a verified partner organisation.',
    )

    # ---- slide 4: safety & ethics ----
    s = prs.slides[4]
    set_lines(
        by_id(s, 179),
        'Every record is synthetic: resources come from public documentation; demo referrals are '
        'fictional, written by the team. No real survivor disclosures.',
    )
    set_lines(
        by_id(s, 184),
        'If a partner inspects the phone they see an expense app — no GBV wording on the visible '
        'shell. The duress PIN shreds real data and shows a decoy; Quick Exit jumps to a neutral site.',
    )
    set_lines(
        by_id(s, 189),
        'Entries are encrypted on-device; keys derive from her PIN and never leave it. Partners '
        'decrypt referrals in their own browser — the server stores ciphertext only. No analytics.',
    )
    set_lines(
        by_id(s, 194),
        'AI is retrieval-only over human-curated snippets — it cannot invent advice. Consent is '
        'asked before anything leaves the device; offline fallback always works; queries are never stored.',
    )

    # ---- slide 5: inclusion ----
    s = prs.slides[5]
    set_lines(
        by_id(s, 210),
        'Automated axe-core scans in the Playwright suite, keyboard navigation, ≥44px touch '
        'targets, high-contrast themes, plain language.',
    )
    set_lines(
        by_id(s, 215),
        'Full English, Amharic and Afaan Oromo catalogs across the UI, resources and the Telegram '
        'bot; pending native-speaker review.',
    )
    set_lines(
        by_id(s, 220),
        'Offline-first PWA: ~131 KB first load, service-worker caching, vault fully usable with '
        'no connection on a basic Android phone.',
    )
    set_lines(
        by_id(s, 225),
        'Manual testers (no real case data) flagged three things we fixed: a calm lock-and-return '
        'button, future-date rejection in the entry form, and a clearer partner inbox — now '
        'shipped as case notes and a contacted status.',
    )

    # ---- slide 6: what is next ----
    s = prs.slides[6]
    set_lines(
        by_id(s, 241),
        'Finish native-speaker review, run the device test matrix on low-end Android, polish '
        'backup-import UX, stand up a public HTTPS demo.',
    )
    set_lines(
        by_id(s, 246),
        'Pilot with one Addis Ababa partner organisation; onboard 2–3 verified orgs to the '
        'referral portal; content review with GBV practitioners.',
    )
    set_lines(
        by_id(s, 251),
        '3+ regions, Tigrinya and Somali catalogs, SMS fallback for referrals, partner '
        'dashboards and a notification path.',
    )
    set_lines(
        by_id(s, 254),
        'GBV practitioners to review content, 1–2 pilot partner organisations, native '
        'Amharic/Oromo reviewers, low-cost hosting.',
    )
    set_lines(
        by_id(s, 257),
        'Referrals completed end-to-end and median time from first entry to a partner response '
        'during the pilot.',
    )

    # ---- drop the MVP-status slide (index 3) ----
    slide_ids = prs.slides._sldIdLst
    slide_ids.remove(list(slide_ids)[3])

    # ---- remove every "REVIEWERS LOOK FOR" sidebar + renumber kickers ----
    total = len(list(prs.slides))
    for idx, slide in enumerate(prs.slides):
        for sh in list(slide.shapes):
            if sh.left is not None and Emu(sh.left).inches > 7.2:
                sh._element.getparent().remove(sh._element)
        for sh in slide.shapes:
            if sh.has_text_frame:
                text = sh.text_frame.text
                if ' / ' in text and any(
                    tag in text
                    for tag in ('PROBLEM', 'SOLUTION', 'SAFETY', 'INCLUSION', 'NEXT', 'MVP')
                ):
                    label = text.split('·')[-1].strip()
                    set_lines(sh, f'{idx + 1} / {total}  ·  {label}')

    prs.save(out)
    print('wrote', out)


if __name__ == '__main__':
    main()
