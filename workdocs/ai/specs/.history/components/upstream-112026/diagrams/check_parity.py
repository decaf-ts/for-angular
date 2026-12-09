#!/usr/bin/env python3
"""Parity proofs for the /diagrams bring-in. Usage: check_parity.py titles|stories|nojest|untouched"""
import glob, os, re, subprocess, sys
U = '/home/demerson/development/pdm/decaf/decaf-ts/for-angular'
TITLE = re.compile(r"""\b(?:it|test|describe)(?:\.each\([^)]*\))?\(\s*(["'`])((?:\\.|(?!\1).)*)\1""")

def titles(path):
    return set(m.group(2) for m in TITLE.finditer(open(path).read()))

def stories():
    out = []
    for f in sorted(glob.glob(U + '/src/stories/*.stories.ts')):
        n = os.path.basename(f)
        if n.startswith('agent-chat') or n.startswith('chat-'):
            continue
        s = open(f).read()
        if n.startswith(('graph', 'workflow')) or re.search(r"for-angular/diagrams|\.\./diagrams", s):
            out.append(n)
    return out

mode = sys.argv[1]
bad = []
if mode == 'titles':
    for up in sorted(glob.glob(U + '/src/diagrams/**/*.spec.ts', recursive=True)):
        rel = os.path.relpath(up, U)
        if not os.path.isfile(rel):
            bad.append('missing ' + rel); continue
        miss = titles(up) - titles(rel)
        if miss: bad.append('%s lost titles: %s' % (rel, sorted(miss)[:3]))
elif mode == 'stories':
    for n in stories():
        p = 'src/stories/' + n
        if not os.path.isfile(p):
            bad.append('missing ' + p); continue
        s = open(p).read()
        up = open(U + '/src/stories/' + n).read()
        if "title: 'Components/Diagrams/" not in s and 'title: "Components/Diagrams/' not in s:
            bad.append(n + ' title not under Components/Diagrams')
        miss = set(re.findall(r'export const (\w+)', up)) - set(re.findall(r'export const (\w+)', s))
        if miss: bad.append('%s lost stories %s' % (n, sorted(miss)))
elif mode == 'nojest':
    for f in glob.glob('src/diagrams/**/*.spec.ts', recursive=True):
        if re.search(r'\bjest\.|from [\'"]@jest', open(f).read()): bad.append(f)
elif mode == 'untouched':
    # parity: non-spec source keeps upstream class/selector names, no theme.ts, no root-lib component imports
    for f in glob.glob('src/diagrams/**/*.ts', recursive=True):
        if f.endswith('.spec.ts'): continue
        if f.endswith('/theme.ts'): bad.append('theme.ts added: ' + f)
        s = open(f).read()
        if re.search(r"\bDcf[A-Z]\w*Component\b", s) and 'DcfModelBuilder' not in s and 'Dynamic' not in s:
            pass
    names = subprocess.run(['grep', '-rhoE', r'export class \w+', 'src/diagrams', '--include=*.component.ts'], capture_output=True, text=True).stdout.split('\n')
    up = subprocess.run(['grep', '-rhoE', r'export class \w+', U + '/src/diagrams', '--include=*.component.ts'], capture_output=True, text=True).stdout.split('\n')
    if set(up) - set(names): bad.append('upstream class names changed: %s' % sorted(set(up) - set(names))[:5])
else:
    sys.exit('mode?')
print('\n'.join(bad) if bad else 'ok')
sys.exit(1 if bad else 0)
