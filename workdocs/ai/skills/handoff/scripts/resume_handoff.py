#!/usr/bin/env python3
"""Mark a handoff as resumed: stamp who resumed it, move it to history/.

Call this once a fresh agent has read a handoff and started acting on it.
Keeps the active handoffs directory limited to documents still awaiting
pickup, and preserves every handoff ever written under history/ for audit.
Shortcut for `close_artifact.py <handoff> --resolution resumed`.

Stdlib-only.
"""


import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import config_loader  # noqa: E402
from close_artifact import add_closer_args, close, closer_fields  # noqa: E402
from handoff_template_generator import _find_latest_handoff  # noqa: E402


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Stamp and move a resumed handoff into history/.")
    parser.add_argument(
        "path",
        nargs="?",
        default=None,
        help="Handoff file to move. Defaults to the most recent active handoff.",
    )
    add_closer_args(parser)
    parser.add_argument("--print-path-only", action="store_true")
    args = parser.parse_args(argv)

    config = config_loader.load_config()
    src = Path(args.path) if args.path else _find_latest_handoff(config)
    if src is None:
        raise SystemExit("No active handoff found to resume.")
    dest = close(src, config, closer_fields(args, "resumed"))

    print(str(dest) if args.print_path_only else f"Moved to history: {dest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
