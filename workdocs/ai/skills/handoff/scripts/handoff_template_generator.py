#!/usr/bin/env python3
"""Handoff template generator.

Creates a 5-section scaffold at the configured save location. The agent
fills in the bodies. Prints the resulting path to stdout.

Stdlib-only.
"""


import argparse
import datetime as dt
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import config_loader  # noqa: E402


def _slugify(text: str, max_len: int = 40) -> str:
    text = re.sub(r"[^A-Za-z0-9]+", "-", text).strip("-").lower()
    return text[:max_len].rstrip("-")


def _git_context(cwd: Path) -> str | None:
    def _run(cmd: list[str]) -> str | None:
        try:
            result = subprocess.run(
                cmd,
                cwd=str(cwd),
                check=False,
                capture_output=True,
                text=True,
                timeout=5,
            )
        except (OSError, subprocess.SubprocessError):
            return None
        if result.returncode != 0:
            return None
        return result.stdout.strip()

    if _run(["git", "rev-parse", "--is-inside-work-tree"]) != "true":
        return None
    branch = _run(["git", "branch", "--show-current"]) or "(detached)"
    last_commit = _run(["git", "log", "-1", "--oneline"]) or "(no commits)"
    status = _run(["git", "status", "--porcelain"]) or ""
    dirty_count = sum(1 for line in status.splitlines() if line.strip())
    lines = [
        "_Git context (auto-included from config)._",
        "",
        f"- Branch: `{branch}`",
        f"- Last commit: `{last_commit}`",
        f"- Dirty files: {dirty_count}",
    ]
    return "\n".join(lines)


# Shared naming scheme for every artifact type in this directory: bugs and
# tickets (see the global artifacts rule) already use PREFIX-DD-MM-YYYY-NN;
# handoffs now follow the exact same pattern, plus a slug for readability.
ARTIFACT_TYPES = ("handoff", "bug", "ticket")
_SEQ_RE_TEMPLATE = r"^{prefix}-{date}-(\d{{2}})(?:-|\.md$)"


def _save_dirs(config: dict) -> list[Path]:
    """Directories where existing *active* (non-history) handoffs might live."""
    dirs = [config_loader.handoffs_dir(config)]
    return [d for d in dirs if d.exists()]


def _find_latest_handoff(config: dict) -> Path | None:
    latest: tuple[float, Path] | None = None
    for d in _save_dirs(config):
        try:
            for entry in d.iterdir():
                if not entry.is_file() or not entry.name.upper().startswith("HANDOFF-"):
                    continue
                try:
                    mtime = entry.stat().st_mtime
                except OSError:
                    continue
                if latest is None or mtime > latest[0]:
                    latest = (mtime, entry)
        except OSError:
            continue
    return latest[1] if latest else None


def _next_sequence(dirs: list[Path], prefix: str, date_part: str) -> int:
    pattern = re.compile(_SEQ_RE_TEMPLATE.format(prefix=re.escape(prefix), date=re.escape(date_part)))
    highest = 0
    for d in dirs:
        try:
            for entry in d.iterdir():
                m = pattern.match(entry.name)
                if m:
                    highest = max(highest, int(m.group(1)))
        except OSError:
            continue
    return highest + 1


def resolve_artifact_path(config: dict, type_: str, title: str, now: dt.datetime) -> Path:
    """Resolve the next PREFIX-DD-MM-YYYY-NN-slug.md path for handoff/bug/ticket.

    Sequence is per-type, per-day (bugs and tickets number independently, and
    neither competes with handoff numbering).
    """
    if type_ not in ARTIFACT_TYPES:
        raise SystemExit(f"Unknown artifact type: {type_} (expected one of {ARTIFACT_TYPES})")
    prefix = type_.upper()
    date_part = now.strftime("%d-%m-%Y")
    active = config_loader.handoffs_dir(config)
    history = config_loader.handoffs_history_dir(config)
    active.mkdir(parents=True, exist_ok=True)
    nn = _next_sequence([active, history], prefix, date_part)
    slug = _slugify(title)
    filename = f"{prefix}-{date_part}-{nn:02d}-{slug}.md" if slug else f"{prefix}-{date_part}-{nn:02d}.md"
    return active / filename


def _scaffold(goal: str, git_block: str | None, now: dt.datetime, author: str = "", session: str = "") -> str:
    iso = now.replace(microsecond=0).isoformat() + "Z"
    git_section = git_block if git_block else "_<!-- git context disabled or not in a repo -->_"
    # The session handing off, not the subagent writing the file.
    author = author or "<harness>/<model>"
    session = session or "<harness session id>"
    return f"""---
generated_at: {iso}
author: {author}
session: {session}
goal: "{goal}"
---

# Handoff — {now.strftime('%Y-%m-%d')}

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

{goal or "_<!-- one sentence: what the next session must accomplish -->_"}

## State of play

{git_section}

_<!-- What's done, what's in flight, what's blocked. Reference artifacts; do not paste them. -->_

- Done: _<!-- ... -->_
- In flight: _<!-- ... -->_
- Blocked: _<!-- ... -->_

## Open decisions

_<!-- What must the next agent decide before continuing? -->_

- _<!-- decision 1, with options and any tradeoffs already considered -->_

## Skills to use

_<!-- 3-5 skills max. One-line why per skill. -->_

- _<!-- skill name — why this session needs it -->_

## Artifacts

_<!-- Paths and URLs only. No duplicated content. -->_

- _<!-- e.g. PR: https://github.com/org/repo/pull/123 -->_
- _<!-- e.g. PRD: documentation/implementation/foo.md -->_

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
"""


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Generate a handoff scaffold, or resolve a BUG/TICKET filename.")
    parser.add_argument(
        "--type",
        choices=ARTIFACT_TYPES,
        default="handoff",
        help="Artifact type. bug/ticket only resolve and print the next filename — "
        "the writing subagent writes their content separately.",
    )
    parser.add_argument("--goal", default="", help="Goal of the next session, or bug/ticket title (used for the slug).")
    parser.add_argument("--author", default="", help="<harness>/<model> of the session handing off, e.g. claude/opus-5.5.")
    parser.add_argument("--session", default="", help="Harness session id of the session handing off.")
    parser.add_argument(
        "--print-path-only",
        action="store_true",
        help="Print only the generated path. Default prints path + brief summary.",
    )
    parser.add_argument(
        "--sample",
        action="store_true",
        help="Render the scaffold to stdout instead of writing a file.",
    )
    parser.add_argument(
        "--no-git",
        action="store_true",
        help="Skip git context even if enabled in config.",
    )
    parser.add_argument(
        "--refresh",
        action="store_true",
        help="Reuse the most recent handoff in the configured location instead of creating a new file. The agent edits it in place.",
    )
    args = parser.parse_args(argv)

    config = config_loader.load_config()
    now = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)
    goal = args.goal.strip()

    if args.type in ("bug", "ticket"):
        path = resolve_artifact_path(config, args.type, goal, now)
        print(str(path))
        return 0

    if args.refresh and not args.sample:
        existing = _find_latest_handoff(config)
        if existing is not None:
            if args.print_path_only:
                print(str(existing))
            else:
                print(f"Refresh: reusing existing handoff at {existing}")
                print("Edit the file in place to reflect the current state.")
            return 0
        # Fall through to creating a new one — refresh becomes create-if-missing.

    git_block: str | None = None
    if not args.no_git and config.get("include_git_context", True):
        git_block = _git_context(Path.cwd())

    content = _scaffold(goal=goal, git_block=git_block, now=now, author=args.author.strip(), session=args.session.strip())

    if args.sample:
        sys.stdout.write(content)
        return 0

    save_path = resolve_artifact_path(config, "handoff", goal, now)
    try:
        save_path.write_text(content, encoding="utf-8")
    except OSError as exc:
        print(f"Failed to write {save_path}: {exc}", file=sys.stderr)
        return 2

    if args.print_path_only:
        print(str(save_path))
    else:
        print(f"Scaffold written: {save_path}")
        print("Fill in the five sections, then run the redaction linter.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
