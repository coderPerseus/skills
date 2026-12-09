"""Apply exact string replacements; abort loudly if any old string is missing."""
import sys
def patch(path, pairs):
    s = open(path).read()
    for old, new in pairs:
        n = s.count(old)
        if n != 1:
            sys.exit(f"[{path}] expected 1 match, found {n}: {old[:80]!r}")
        s = s.replace(old, new)
    open(path, 'w').write(s)
    print(f"{path}: {len(pairs)} edits ok")
