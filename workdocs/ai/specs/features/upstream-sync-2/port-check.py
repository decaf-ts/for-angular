#!/usr/bin/env python3
"""Static proofs for upstream-sync-2. Run from the repository root: port-check.py <mode> [args].

Modes: same <path>..., i18n, catalog, titles <prefix>..., no-test-lost, exports, renames, deps, hygiene.
Set UPSTREAM to override the read-only upstream checkout.
"""
import collections
import json
import os
import re
import subprocess
import sys

UPSTREAM = os.environ.get("UPSTREAM", "/home/demerson/development/_outros/for-angular")
BASE = "38addc52e1662feb5ae13af8be6bce6fdd5f5037"  # ours, before the port
OLD, NEW = "3a43bc5f", "65c74c42"  # upstream range base and target
HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = re.compile(
    r"^\s*(?:it|test)(?:\.each\s*(?:\(.*?\))?)?\s*\(\s*(['\"`])((?:\\.|(?!\1).)*)\1", re.M
)
OFF = re.compile(
    r"\b(?:it|test|describe)\.(?:skip|only|todo|fails?|failing)\b|\b(?:xit|xdescribe|fit|fdescribe)\s*\("
)


def git(*args, cwd="."):
    run = subprocess.run(["git", "-C", cwd, *args], capture_output=True, text=True)
    return run.stdout if run.returncode == 0 else ""


def show(rev, path, cwd="."):
    return git("show", f"{rev}:{path}", cwd=cwd)


def read(path):
    if not os.path.exists(path):
        return ""
    with open(path, encoding="utf-8", errors="replace") as handle:
        return handle.read()


def titles(text):
    return collections.Counter(match.group(2) for match in TITLE.finditer(text))


def exceptions(name="title-exceptions.txt"):
    """Lines of the exceptions file: `<path> :: <id/title> :: <reason>`."""
    rows = read(os.path.join(HERE, name)).splitlines()
    return {tuple(part.strip() for part in row.split(" :: ")[:2]) for row in rows if " :: " in row}


def flat(node, prefix="", leaves_only=False):
    out = {}
    for key, value in node.items():
        if isinstance(value, dict):
            out.update(flat(value, f"{prefix}{key}.", leaves_only))
            # an intermediate node also counts as a usable reference prefix (dynamic keys)
            if not leaves_only:
                out.setdefault(prefix + key, value)
        else:
            out[prefix + key] = value
    return out


def added_lines():
    """(path, line) for every line added since BASE, untracked files included."""
    path = ""
    for line in git("diff", "-U0", BASE, "--", ".").splitlines():
        if line.startswith("+++ "):
            path = line[6:]
        elif line.startswith("+"):
            yield path, line[1:]
    for path in git("ls-files", "--others", "--exclude-standard").splitlines():
        for line in read(path).splitlines():
            yield path, line


def same(paths):
    return [f"{p}: differs from upstream {NEW}" for p in paths if read(p) != show(NEW, p, UPSTREAM)]


def i18n(_):
    bad = []
    for lang in ("en", "pt"):
        path = f"src/lib/i18n/data/{lang}.json"
        ours = flat(json.loads(read(path)), leaves_only=True)
        base = flat(json.loads(show(BASE, path)), leaves_only=True)
        old = flat(json.loads(show(OLD, path, UPSTREAM)), leaves_only=True)
        new = flat(json.loads(show(NEW, path, UPSTREAM)), leaves_only=True)
        bad += [f"{lang}: upstream key missing or different: {k}" for k, v in new.items()
                if k not in old and ours.get(k) != v]
        bad += [f"{lang}: existing key removed or changed: {k}" for k, v in base.items() if ours.get(k) != v]
    return bad


def catalog(_):
    """Every literal `harness.*` key referenced under src/harness-ui and src/agent must
    resolve in en/pt as a full path or a reference prefix, unless excepted."""
    allow = exceptions("catalog-exceptions.txt")
    catalogs = {}
    for lang in ("en", "pt"):
        catalogs[lang] = flat(json.loads(read(f"src/lib/i18n/data/{lang}.json")))
    pat = re.compile(r"[\'\"](harness(?:\.[A-Za-z0-9_-]+)+)[\'\"]")
    bad = []
    for path in git("ls-files", "--cached", "--others", "--exclude-standard",
                    "src/harness-ui", "src/agent").splitlines():
        if not path.endswith((".ts", ".html")):
            continue
        for key in set(pat.findall(read(path))):
            if any(key.startswith(p) for p in ("en.", "pt.")):
                continue
            missing = [lang for lang, entries in catalogs.items()
                       if key not in entries and not any(k.startswith(key + ".") for k in entries)]
            if len(missing) == 2 and (path, key) not in allow:
                bad.append(f"{path}: catalog key not resolvable in en/pt: {key}")
    return bad


def ported_titles(prefixes):
    bad, allowed, seen = [], exceptions(), 0
    for path in git("diff", "--name-only", OLD, NEW, cwd=UPSTREAM).splitlines():
        if not path.endswith(".spec.ts") or not any(path.startswith(p) for p in prefixes):
            continue
        seen += 1
        wanted = titles(show(NEW, path, UPSTREAM)) - titles(show(OLD, path, UPSTREAM))
        ours = titles(read(path))
        bad += [f"{path}: upstream test not ported: {t}" for t in wanted
                if t not in ours and (path, t) not in allowed]
    return bad if seen else [f"no upstream spec under {prefixes}"]


def no_test_lost(_):
    bad, allowed = [], exceptions()
    base_paths = set(git("ls-tree", "-r", "--name-only", BASE).splitlines())
    for path in sorted(base_paths):
        if not re.search(r"\.spec\.(ts|mjs)$", path):
            continue
        before = show(BASE, path)
        lost = titles(before) - titles(read(path))
        bad += [f"{path}: test removed: {t}" for t in lost if (path, t) not in allowed]
    # An off marker (skip/only/todo/fails/failing) may exist only where the reference had
    # one too: at BASE for our own files, or in the upstream NEW tree for ported files.
    for path in git("ls-files", "--cached", "--others", "--exclude-standard").splitlines():
        if not re.search(r"\.spec\.(ts|mjs)$", path):
            continue
        ours = len(OFF.findall(read(path)))
        ref = 0
        if path in base_paths:
            ref = max(ref, len(OFF.findall(show(BASE, path))))
        upstream = show(NEW, path, UPSTREAM)
        if upstream:
            ref = max(ref, len(OFF.findall(upstream)))
        if ours > ref:
            bad.append(f"{path}: {ours} off markers, reference allows {ref}")
    return bad


def exports(_):
    def names(text):
        found = set()
        for block in re.findall(r"export\s+(?:type\s+)?\{([^}]*)\}", text):
            found |= {n.strip().split(" as ")[-1].replace("type ", "") for n in block.split(",") if n.strip()}
        return found

    bad = []
    for path in ("src/harness-ui/public-api.ts", "src/gen-ui/index.ts"):
        bad += [f"{path}: missing export {n}" for n in sorted(names(show(NEW, path, UPSTREAM)) - names(read(path)))]
    return bad


def renames(_):
    old = re.compile(
        r"\bjest\.|\bjasmine\b|\bDecafTranslatePipe\b|\bDecafKanbanCardDirective\b|(?<!Dcf)\bKanbanBoardComponent\b"
        r"|</?decaf-kanban-board|\bdecafKanbanCard\b|(?<!Dcf)\bCodeEditorComponent\b"
        r"|(?<!Dcf)\bChatComposerComponent\b|(?<!Dcf)\bStoryboardTutorialComponent\b"
    )
    return [f"{p}: {line.strip()[:120]}" for p, line in added_lines()
            if p.startswith("src/") and old.search(line)]


def deps(_):
    bad = []
    now, base = json.loads(read("package.json")), json.loads(show(BASE, "package.json"))
    moved = {"@decaf-ts/ui-decorators", "@decaf-ts/integrations"}
    if now.get("version") != "1.6.0":
        bad.append(f"package.json version is {now.get('version')}")
    if now.get("license") != "MPL-2.0":
        bad.append(f"package.json license is {now.get('license')}")
    lock = json.loads(read("package-lock.json"))
    if lock.get("version") != "1.6.0" or lock["packages"][""].get("version") != "1.6.0":
        bad.append("package-lock.json root version is not 1.6.0")
    for section in ("dependencies", "devDependencies", "peerDependencies", "overrides"):
        before, after = base.get(section, {}), now.get(section, {})
        for name in sorted(set(before) | set(after)):
            if name in moved and section in ("devDependencies", "peerDependencies"):
                if name in before and after.get(name) != "^1.8.0":
                    bad.append(f"{section}.{name} is {after.get(name)}, expected ^1.8.0")
            elif before.get(name) != after.get(name):
                bad.append(f"{section}.{name} changed: {before.get(name)} -> {after.get(name)}")
    for name in moved:
        installed = json.loads(read(f"node_modules/{name}/package.json") or "{}").get("version", "")
        if not installed.startswith("1.8."):
            bad.append(f"installed {name} is {installed or 'missing'}")
    # our generators live in tools/ (upstream's schematics/): license follows the owner's port rule
    tools = json.loads(read("tools/package.json") or "{}")
    if tools.get("license") != "MPL-2.0":
        bad.append(f"tools/package.json license is {tools.get('license') or 'missing'}, expected MPL-2.0")
    if read("tools/LICENSE.md") != show(NEW, "schematics/LICENSE.md", UPSTREAM):
        bad.append("tools/LICENSE.md differs from upstream schematics/LICENSE.md")
    return bad


def hygiene(_):
    word = "saas" + "kit"
    bad = [f"{p}: new external-kit reference" for p, line in added_lines() if word in line.lower()]
    bad += [f"{p}: must not change" for p in ("AGENTS.md", "README.md")
            if git("diff", "--name-only", BASE, "--", p).strip()]
    bad += [f"{p}: screenshot is tracked" for p in git("diff", "--name-only", BASE, "HEAD").splitlines()
            if p.endswith(".png")]
    bad += [f"{p}: local-only prompt is tracked" for p in git("ls-files", "workdocs/ai/specs").splitlines()
            if p.endswith("-PROMPT.md") and "upstream-sync-2" in p]
    return sorted(set(bad))


MODES = {"same": same, "i18n": i18n, "catalog": catalog, "titles": ported_titles,
         "no-test-lost": no_test_lost, "exports": exports, "renames": renames,
         "deps": deps, "hygiene": hygiene}

if __name__ == "__main__":
    failures = MODES[sys.argv[1]](sys.argv[2:])
    print("\n".join(failures) if failures else f"OK {' '.join(sys.argv[1:])}")
    sys.exit(1 if failures else 0)
