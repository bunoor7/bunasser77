#!/usr/bin/env python3
"""فحص النص العربي قبل التسليم.

usage: arabic_check.py FONT TEXTFILE [TEXTFILE ...]   (txt أو srt بترميز UTF-8)
exit: 0 سليم، 1 يوقف التسليم، 2 تعذر الفحص
يحتاج: pip install fonttools
"""
import re
import sys
import unicodedata

TATWEEL, ZWNJ = "\u0640", "\u200c"
TIMING = re.compile(r"^\s*(\d+|[\d:,.]+\s*-->\s*[\d:,.]+.*)\s*$")
PRESENTATION = re.compile("[\ufb50-\ufdcf\ufdf0-\ufdfb\ufe70-\ufefc]")
ARABIC_ZWNJ = re.compile("[\u0620-\u065f\u0671-\u06d3]\u200c[\u0620-\u065f\u0671-\u06d3]")


def bare(word):
    """الكلمة بلا تشكيل ولا ترقيم ولا رموز مخفية."""
    return "".join(c for c in word if c == TATWEEL or unicodedata.category(c)[0] in "LN")


def check_line(line, cmap):
    problems = []
    missing = sorted({c for c in line
                      if not c.isspace() and unicodedata.category(c) not in ("Cc", "Cf")
                      and ord(c) not in cmap})
    if missing:
        problems.append("الخط لا يرسم " + " ".join(f"«{c}» U+{ord(c):04X}" for c in missing))
    if ARABIC_ZWNJ.search(line):
        problems.append("رمز مخفي (ZWNJ) يقطع وصل كلمة")
    if PRESENTATION.search(line):
        problems.append("أشكال حروف منفصلة (غالبًا من PDF)، أعد كتابة الكلمة")
    for word in line.split():
        w = bare(word)
        # «هـ» بعد التاريخ الهجري صحيحة
        if w.lstrip("0123456789٠١٢٣٤٥٦٧٨٩") == "ه" + TATWEEL:
            continue
        if len(w.strip(TATWEEL)) and (w.startswith(TATWEEL) or w.endswith(TATWEEL)):
            problems.append(f"كشيدة في طرف الكلمة «{word}»")
    return problems


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    try:
        from fontTools.ttLib import TTFont
        cmap = TTFont(argv[0], fontNumber=0).getBestCmap()
        texts = [(p, open(p, encoding="utf-8-sig").read()) for p in argv[1:]]
    except Exception as e:
        print(f"تعذر الفحص: {e}")
        return 2
    failed = 0
    for path, text in texts:
        for number, line in enumerate(text.splitlines(), 1):
            if TIMING.match(line):
                continue
            for problem in check_line(line, cmap):
                failed += 1
                print(f"{path}:{number}: {problem}")
    print(f"{failed} مشكلة" if failed else "النص سليم")
    return 1 if failed else 0


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    sys.exit(main(sys.argv[1:]))
