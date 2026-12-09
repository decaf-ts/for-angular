#!/usr/bin/env python3
"""Close an artifact (HANDOFF / BUG / TICKET): stamp who closed it, move it to history.

Stamping and moving happen in one step so an artifact can never land in
history without a record of who resolved it and how. Hand-editing the
frontmatter is exactly what this script exists to prevent.

Frontmatter keys written (replacing any previous resolved_* keys):
    resolved_by:      <harness>/<model> of the session that closed it
    resolved_session: harness session id (optional)
    resolved_at:      YYYY-MM-DD
    resolution:       fixed | wontfix | duplicate | obsolete | resumed
    resolution_note:  free text (optional), e.g. "duplicate of BUG-..."

Stdlib-only.
"""


import argparse
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import config_loader  # noqa: E402

RESOLUTIONS = ("fixed", "wontfix", "duplicate", "obsolete", "resumed")
_KEYS = ("resolved_by", "resolved_session", "resolved_at", "resolution", "resolution_note")


def stamp(text: str, fields: dict[str, str]) -> str:
    """Return text with `fields` written into its leading YAML frontmatter.

    Values are JSON-quoted so a colon or quote in a note cannot break the YAML.
    A file without frontmatter gets a new block.
    """
    new_lines = [f"{k}: {json.dumps(v)}" for k, v in fields.items() if v]
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            kept = [
                line for line in text[4:end].split("\n")
                if line and line.split(":", 1)[0].strip() not in _KEYS
            ]
            return "---\n" + "\n".join(kept + new_lines) + text[end:]
    return "---\n" + "\n".join(new_lines) + "\n---\n\n" + text


def close(path: Path, config: dict, fields: dict[str, str]) -> Path:
    if not path.is_file():
        raise SystemExit(f"Not a file: {path}")
    history = config_loader.handoffs_history_dir(config)
    if path.resolve().parent == history.resolve():
        raise SystemExit(f"Already in history: {path}")
    history.mkdir(parents=True, exist_ok=True)
    dest = history / path.name
    if dest.exists():
        dest = history / f"{path.stem}-{int(path.stat().st_mtime)}{path.suffix}"
    path.write_text(stamp(path.read_text(encoding="utf-8"), fields), encoding="utf-8")
    path.rename(dest)
    return dest


def add_closer_args(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--author", required=True,
                        help="<harness>/<model> of the session closing it, e.g. claude/opus-5.5.")
    parser.add_argument("--session", default="", help="Harness session id of the session closing it.")


def closer_fields(args: argparse.Namespace, resolution: str, note: str = "") -> dict[str, str]:
    return {
        "resolved_by": args.author.strip(),
        "resolved_session": args.session.strip(),
        "resolved_at": dt.date.today().isoformat(),
        "resolution": resolution,
        "resolution_note": note.strip(),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Stamp who closed an artifact and move it into history/.")
    parser.add_argument("path", help="HANDOFF-/BUG-/TICKET-*.md file to close.")
    parser.add_argument("--resolution", required=True, choices=RESOLUTIONS)
    parser.add_argument("--note", default="", help='Optional, e.g. "duplicate of BUG-17-09-2026-01".')
    add_closer_args(parser)
    parser.add_argument("--print-path-only", action="store_true")
    args = parser.parse_args(argv)

    dest = close(Path(args.path), config_loader.load_config(), closer_fields(args, args.resolution, args.note))
    print(str(dest) if args.print_path_only else f"Closed ({args.resolution}) and moved to history: {dest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
