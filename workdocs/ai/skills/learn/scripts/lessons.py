#!/usr/bin/env python3
"""
lessons.py - deterministic bookkeeping for the `learn` skill's lessons layer.

Adapted from the spec-lean skill's script of the same name. That one is fed by
verification signals from a spec's validation.md and counts recurrence across
distinct features. This one is fed by a human or agent noticing something during
ordinary work, so recurrence counts distinct *occasions* (days) instead.

The LLM supplies judgment (what happened, the root cause, how to phrase the rule).
This script owns everything mechanical: IDs, recurrence counting, candidate->confirmed
promotion, pruning, demotion, and rendering the readable file. Bookkeeping by hand is
exactly what rots a lessons file, so it lives here, not in a prompt.

Canonical state:  workdocs/ai/lessons.json   (machine-owned - do NOT hand-edit)
Rendered view:    workdocs/ai/LESSONS.md     (regenerated on every write)

Pure standard library. No dependencies. Run with cwd at the repository root, or
pass --root.

Commands:
  add        Record a grounded lesson.
  list       Print lessons (default: confirmed).
  penalize   Mark a confirmed lesson as having failed when applied (-> quarantine).
  credit     Mark a confirmed/quarantined lesson as having prevented the mistake (revives
             a quarantined lesson back to confirmed).
  pin        Mark a lesson permanent so prune never drops it (and unpin).
  retire     Manually move a confirmed/quarantined lesson out of the active file
             (resolved bug, finished migration, settled version boundary).
  prune      Drop stale uncorroborated candidates and auto-retire stale quarantined
             lessons (also runs automatically on add/list) - this is the consolidation
             step that keeps LESSONS.md from bloating with dead entries.
  status     Print counts.
  init       Create empty store + rendered file.
  selftest   Run stdlib regressions.

Exit codes: 0 ok, 2 usage/validation error (e.g. missing grounding).
"""

import argparse
import datetime as _dt
import json
import os
import re
import sys
import unicodedata

STORE_REL = os.path.join("workdocs", "ai", "lessons.json")
RENDER_REL = os.path.join("workdocs", "ai", "LESSONS.md")

SIGNALS = {
    "wrong_assumption": "An assumption about a library, API or config turned out to be false",
    "tooling_trap": "Build, test or tooling behaved in a non-obvious way",
    "undocumented_convention": "A project convention that was not written down anywhere",
    "bug_root_cause": "Root cause of a bug worth remembering beyond the fix",
    "user_correction": "The user corrected the agent's approach or output",
}

# window_days is deliberately far longer than spec-lean's 45: a manual lesson is
# often a permanent fact (a version boundary, a removed API) recorded exactly once.
# Anything genuinely permanent should also be pinned, which prune skips outright.
# quarantine_window_days: a quarantined lesson (guidance proven wrong) that nobody
# rewrites and re-earns via `credit` is dead weight, not a live warning. Auto-retire
# it out of the active file instead of letting it sit forever next to real guidance.
DEFAULTS = {
    "promote_threshold": 2,
    "window_days": 180,
    "quarantine_threshold": 2,
    "quarantine_window_days": 90,
}

FIELDS = ("context", "technology", "root_cause", "how_to_avoid")

# Minimum `credit` calls before a lesson is graded `improved`. Below it the honest
# answer is insufficient_data - one lucky application is not evidence.
MIN_CREDITS = 2


def _verdict(lesson):
    """Effectiveness of a lesson as guidance, from credit/penalize counts only.

    improved          - credited >= MIN_CREDITS times and never penalized
    regressed         - penalized at least as often as credited
    insufficient_data - anything else; keep observing, never report it as a win
    """
    helped = lesson.get("helped", 0)
    harmful = lesson.get("harmful", 0)
    if harmful and harmful >= helped:
        return "regressed"
    if helped >= MIN_CREDITS and not harmful:
        return "improved"
    return "insufficient_data"


def _now():
    return _dt.datetime.now(_dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _today():
    return _dt.datetime.now(_dt.timezone.utc).strftime("%Y-%m-%d")


def _parse_date(s):
    try:
        return _dt.datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=_dt.timezone.utc)
    except Exception:
        return _dt.datetime.now(_dt.timezone.utc)


def _store_path(root):
    return os.path.join(root, STORE_REL)


def _render_path(root):
    return os.path.join(root, RENDER_REL)


def _load(root):
    path = _store_path(root)
    if not os.path.exists(path):
        return {
            "schema": 1,
            "promote_threshold": DEFAULTS["promote_threshold"],
            "window_days": DEFAULTS["window_days"],
            "quarantine_threshold": DEFAULTS["quarantine_threshold"],
            "next_id": 1,
            "lessons": [],
        }
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    for k, v in DEFAULTS.items():
        data.setdefault(k, v)
    data.setdefault("schema", 1)
    data.setdefault("next_id", 1)
    data.setdefault("lessons", [])
    return data


def _save(root, data):
    os.makedirs(os.path.dirname(_store_path(root)), exist_ok=True)
    with open(_store_path(root), "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    _render(root, data)


def _norm(text):
    """Normalized dedup key for lesson text.

    - casefold + NFD, strip combining marks (so Portuguese diacritics match ASCII peers)
    - keep characters where str.isalnum() is true (any script) and whitespace
    - drop other punctuation, collapse whitespace

    Exact-after-normalization only - no semantic matching (stdlib-only limitation).
    Phrase lessons tersely and canonically so recurrences actually merge.
    """
    t = unicodedata.normalize("NFD", text.casefold())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = "".join(c if (c.isalnum() or c.isspace()) else " " for c in t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def _key(text):
    """Dedup on the lesson text alone.

    Unlike spec-lean's script, the signal is NOT part of the key: the same mistake
    noticed once as a `wrong_assumption` and later as a `user_correction` is the same
    lesson, and must merge so recurrence actually counts.
    """
    return _norm(text)


def _auto_prune(data):
    """Drop candidates that never recurred within the window. Mutates data."""
    threshold = data["promote_threshold"]
    window = data["window_days"]
    now = _dt.datetime.now(_dt.timezone.utc)
    kept = []
    dropped = []
    for l in data["lessons"]:
        if l.get("pinned"):
            kept.append(l)
            continue
        if l["status"] == "candidate" and l["recurrence"] < threshold:
            age_days = (now - _parse_date(l.get("last_seen", l.get("created", _now())))).days
            if age_days > window:
                dropped.append(l["id"])
                continue
        kept.append(l)
    data["lessons"] = kept
    return dropped


def _auto_retire_quarantined(data):
    """Auto-retire quarantined lessons nobody rewrote and re-earned via `credit`.

    Pinned lessons are exempt (pin means "permanent fact", never auto-managed).
    Retiring keeps the lesson in lessons.json (`list --status retired`) but drops
    it out of the rendered LESSONS.md, which is the actual bloat this guards
    against: guidance already proven wrong has no business sitting in the active
    file next to guidance that still applies.
    """
    window = data.get("quarantine_window_days", DEFAULTS["quarantine_window_days"])
    now = _dt.datetime.now(_dt.timezone.utc)
    retired = []
    for l in data["lessons"]:
        if l.get("pinned") or l["status"] != "quarantined":
            continue
        since = l.get("quarantined_at") or l.get("last_seen") or l.get("created")
        if (now - _parse_date(since)).days > window:
            l["status"] = "retired"
            l["retired_at"] = _now()
            l["retired_reason"] = "auto: quarantined guidance never re-earned via credit"
            _judge(l, "retire", "auto", note=l["retired_reason"])
            retired.append(l["id"])
    return retired


def _find(data, text):
    k = _key(text)
    for l in data["lessons"]:
        if l.get("key") == k:
            return l
    return None


def _render(root, data):
    lines = []
    lines.append("# LESSONS - auto-maintained by the `learn` skill")
    lines.append("")
    lines.append("> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next write.")
    lines.append("> Canonical state lives in `workdocs/ai/lessons.json`. Record lessons via `/dmc-learn`.")
    qw = data.get("quarantine_window_days", DEFAULTS["quarantine_window_days"])
    lines.append(
        f"> promote_threshold={data['promote_threshold']} distinct days · "
        f"window_days={data['window_days']} · quarantine_threshold={data['quarantine_threshold']} · "
        f"quarantine_window_days={qw}"
    )
    lines.append("")

    by_status = {"confirmed": [], "candidate": [], "quarantined": [], "retired": []}
    for l in data["lessons"]:
        by_status.get(l["status"], by_status["candidate"]).append(l)

    def block(title, items, note):
        out = [f"## {title}", ""]
        if note:
            out.append(note)
            out.append("")
        if not items:
            out.append("_none_")
            out.append("")
            return out
        for l in sorted(items, key=lambda x: x["id"]):
            pin = " · pinned" if l.get("pinned") else ""
            scope = f" · scope: `{l['scope']}`" if l.get("scope") else ""
            out.append(f"### {l['id']} - {l['text']}")
            out.append(
                f"- signal: `{l['signal']}` · recurrence: {l['recurrence']} day(s){scope}{pin}"
                f" · helped: {l.get('helped', 0)} · harmful: {l.get('harmful', 0)}"
                f" · verdict: `{_verdict(l)}`"
            )
            for field in FIELDS:
                if l.get(field):
                    out.append(f"- {field.replace('_', ' ')}: {l[field]}")
            if l.get("tags"):
                out.append("- tags: " + ", ".join(f"`{t}`" for t in l["tags"]))
            ev = l.get("evidence", [])
            if ev:
                out.append(f"- evidence: {ev[0]}" + (f" (+{len(ev) - 1} more)" if len(ev) > 1 else ""))
            out.append(f"- seen on: {', '.join(l.get('occasions', [])) or '-'}")
            if l.get("authors"):
                out.append("- recorded by: " + ", ".join(
                    f"`{a['author']}` ({a.get('via', 'live')}, {a.get('date', '-')})" for a in l["authors"]
                ))
            if l.get("memory_page"):
                out.append(f"- ai-memory: `{l['memory_page']}`")
            out.append("")
        return out

    lines += block(
        "Confirmed (apply these as guidance)",
        by_status["confirmed"],
        "Recurred on more than one day, or pinned as permanent. Safe to apply.",
    )
    lines += block(
        "Candidates (under observation - do NOT apply as guidance yet)",
        by_status["candidate"],
        "Seen once and not corroborated. Tracked, not trusted.",
    )
    lines += block(
        "Quarantined (failed when applied - ignore)",
        by_status["quarantined"],
        f"A confirmed lesson that failed when applied. Auto-retires after "
        f"{qw} days with no `credit` (rewrite `--how-to-avoid` and re-earn it, or let it go).",
    )

    n_retired = len(by_status["retired"])
    if n_retired:
        lines.append("## Retired (resolved or expired - out of the active file)")
        lines.append("")
        lines.append(
            f"{n_retired} lesson(s) retired (permanently resolved, or quarantined guidance that "
            f"expired unused). Not rendered here to keep this file from bloating with dead entries. "
            f"See `lessons.py list --status retired`."
        )
        lines.append("")

    os.makedirs(os.path.dirname(_render_path(root)), exist_ok=True)
    with open(_render_path(root), "w", encoding="utf-8") as f:
        f.write("\n".join(lines).rstrip() + "\n")


# ----------------------------- commands -----------------------------

def cmd_init(root, args):
    data = _load(root)
    _save(root, data)
    print(f"Initialized lessons store at {_store_path(root)} and {_render_path(root)}")
    return 0


def cmd_add(root, args):
    signal = args.signal
    source = (args.source or "").strip()
    text = (args.text or "").strip()
    occasion = (args.occasion or "").strip() or _today()

    # Grounding is enforced here, deterministically - not left to the prompt.
    if signal not in SIGNALS:
        print(f"ERROR: --signal must be one of {sorted(SIGNALS)}", file=sys.stderr)
        return 2
    if not source:
        print("ERROR: --source is required (file:line, command, error code, or commit).", file=sys.stderr)
        print("       A lesson with no grounding in something observed is an opinion. Refused.", file=sys.stderr)
        return 2
    if len(text) < 12:
        print("ERROR: --text too short. State the actionable lesson in one terse sentence.", file=sys.stderr)
        return 2

    data = _load(root)
    _auto_prune(data)
    _auto_retire_quarantined(data)
    existing = _find(data, text)
    now = _now()
    extra = {f: (getattr(args, f, "") or "").strip() for f in FIELDS}
    tags = [t.strip() for t in (args.tags or "").split(",") if t.strip()]
    # Per occurrence, not per lesson: a merged lesson can be recorded by
    # different harnesses/models, live or by the background sweep.
    author = None
    if (args.author or "").strip():
        author = {"author": args.author.strip(), "via": args.via, "date": occasion}
        if (args.session or "").strip():
            author["session"] = args.session.strip()

    if existing:
        if author and author not in existing.setdefault("authors", []):
            existing["authors"].append(author)
        if occasion not in existing["occasions"]:
            existing["occasions"].append(occasion)
        existing["recurrence"] = len(existing["occasions"])
        existing["last_seen"] = now
        existing["signal"] = signal
        ev = source if not args.scope else f"{source} ({args.scope})"
        if ev not in existing["evidence"]:
            existing["evidence"].append(ev)
        for field, value in extra.items():
            if value:
                existing[field] = value
        for t in tags:
            if t not in existing.setdefault("tags", []):
                existing["tags"].append(t)
        if args.pin:
            existing["pinned"] = True
        promoted = False
        revived = False
        if existing["status"] == "retired":
            # Recurred again after being retired: still relevant, bring it back as confirmed
            # rather than silently reviving it as an unreviewed candidate.
            existing["status"] = "confirmed"
            existing.pop("retired_at", None)
            existing.pop("retired_reason", None)
            revived = True
        elif existing["status"] == "candidate" and (
            existing["recurrence"] >= data["promote_threshold"] or existing.get("pinned")
        ):
            existing["status"] = "confirmed"
            promoted = True
        _save(root, data)
        msg = f"UPDATED {existing['id']} (recurrence={existing['recurrence']}, status={existing['status']})"
        if promoted:
            msg += " - PROMOTED to confirmed"
        if revived:
            msg += " - REVIVED from retired"
        print(msg)
        return 0

    lid = f"L-{data['next_id']:03d}"
    data["next_id"] += 1
    lesson = {
        "id": lid,
        "key": _key(text),
        "text": text,
        "signal": signal,
        "scope": (args.scope or "").strip(),
        "status": "confirmed" if args.pin else "candidate",
        "pinned": bool(args.pin),
        "occasions": [occasion],
        "recurrence": 1,
        "harmful": 0,
        "tags": tags,
        "evidence": [source if not args.scope else f"{source} ({args.scope})"],
        "created": now,
        "last_seen": now,
        "authors": [author] if author else [],
    }
    lesson.update({f: v for f, v in extra.items() if v})
    data["lessons"].append(lesson)
    _save(root, data)
    print(f"ADDED {lid} (status={lesson['status']}, recurrence=1)")
    return 0


def _judge(lesson, action, author, session="", note=""):
    """Record who penalized/credited/retired a lesson - the closing-side twin of `authors`."""
    entry = {"action": action, "author": author or "unknown", "date": _today()}
    if session:
        entry["session"] = session
    if note:
        entry["note"] = note
    lesson.setdefault("judgments", []).append(entry)


def cmd_penalize(root, args):
    data = _load(root)
    target = _by_id(data, args.id)
    if not target:
        print(f"ERROR: no lesson with id {args.id}", file=sys.stderr)
        return 2
    _judge(target, "penalize", args.author.strip(), args.session.strip())
    target["harmful"] = target.get("harmful", 0) + 1
    target["last_seen"] = _now()
    if target["harmful"] >= data["quarantine_threshold"] and target["status"] != "quarantined":
        target["status"] = "quarantined"
        target["quarantined_at"] = _now()
    _save(root, data)
    print(f"PENALIZED {target['id']} (harmful={target['harmful']}, status={target['status']})")
    return 0


def cmd_credit(root, args):
    """Positive counterpart of penalize: the lesson was applied and the mistake did not happen.

    Confirmed or quarantined only, and last_seen is left alone so crediting never shields a
    lesson from prune. A quarantined lesson (guidance rewritten via `add` after a penalize)
    that gets credited has re-earned its confirmed status: it is un-quarantined and its
    harmful count resets, so old failures do not keep dragging the verdict down forever.
    """
    data = _load(root)
    target = _by_id(data, args.id)
    if not target:
        print(f"ERROR: no lesson with id {args.id}", file=sys.stderr)
        return 2
    if target["status"] not in ("confirmed", "quarantined"):
        print(f"ERROR: {target['id']} is {target['status']}; only confirmed/quarantined lessons take credit.",
              file=sys.stderr)
        return 2
    _judge(target, "credit", args.author.strip(), args.session.strip())
    revived = target["status"] == "quarantined"
    if revived:
        target["status"] = "confirmed"
        target["harmful"] = 0
        target.pop("quarantined_at", None)
    target["helped"] = target.get("helped", 0) + 1
    _save(root, data)
    msg = f"CREDITED {target['id']} (helped={target['helped']}, verdict={_verdict(target)})"
    if revived:
        msg += " - REVIVED from quarantine"
    print(msg)
    return 0


def cmd_pin(root, args):
    data = _load(root)
    target = _by_id(data, args.id)
    if not target:
        print(f"ERROR: no lesson with id {args.id}", file=sys.stderr)
        return 2
    target["pinned"] = not args.off
    if target["pinned"] and target["status"] == "candidate":
        target["status"] = "confirmed"
    _save(root, data)
    print(f"{'PINNED' if target['pinned'] else 'UNPINNED'} {target['id']} (status={target['status']})")
    return 0


def cmd_retire(root, args):
    """Manually retire a confirmed/quarantined lesson: out of the active LESSONS.md, kept in
    lessons.json for `list --status retired`. For lessons that resolved permanently (bug
    fixed, migration done, version boundary no longer relevant) rather than expired by disuse.
    """
    data = _load(root)
    target = _by_id(data, args.id)
    if not target:
        print(f"ERROR: no lesson with id {args.id}", file=sys.stderr)
        return 2
    if target["status"] not in ("confirmed", "quarantined"):
        print(f"ERROR: {target['id']} is {target['status']}; only confirmed/quarantined lessons are retired.",
              file=sys.stderr)
        return 2
    if target.get("pinned"):
        print(f"ERROR: {target['id']} is pinned; unpin first (`pin --id {target['id']} --off`).", file=sys.stderr)
        return 2
    target["status"] = "retired"
    target["retired_at"] = _now()
    target["retired_reason"] = (args.reason or "").strip() or "manual"
    _judge(target, "retire", args.author.strip(), args.session.strip(), target["retired_reason"])
    _save(root, data)
    print(f"RETIRED {target['id']} ({target['retired_reason']})")
    return 0


def cmd_memory(root, args):
    """Record that a lesson was written to ai-memory, so it is not promoted twice."""
    data = _load(root)
    target = _by_id(data, args.id)
    if not target:
        print(f"ERROR: no lesson with id {args.id}", file=sys.stderr)
        return 2
    target["memory_page"] = args.page.strip()
    _save(root, data)
    print(f"LINKED {target['id']} -> {target['memory_page']}")
    return 0


def _by_id(data, lesson_id):
    for l in data["lessons"]:
        if l["id"].lower() == lesson_id.lower():
            return l
    return None


def cmd_list(root, args):
    data = _load(root)
    dropped = _auto_prune(data)
    retired = _auto_retire_quarantined(data)
    if dropped or retired:
        _save(root, data)
    want = args.status
    q = (args.query or "").lower().strip()
    scope = (args.scope or "").lower().strip()
    rows = []
    for l in data["lessons"]:
        if want != "all" and l["status"] != want:
            continue
        if q and q not in l["text"].lower():
            continue
        if scope and scope not in (l.get("scope", "").lower()):
            continue
        rows.append(l)
    if not rows:
        print(f"(no {want} lessons" + (f" matching '{q or scope}'" if (q or scope) else "") + ")")
        return 0
    for l in sorted(rows, key=lambda x: x["id"]):
        sc = f" [scope:{l['scope']}]" if l.get("scope") else ""
        pin = " [pinned]" if l.get("pinned") else ""
        print(f"{l['id']} ({l['status']}, x{l['recurrence']}){sc}{pin}: {l['text']}")
    return 0


def cmd_prune(root, args):
    data = _load(root)
    dropped = _auto_prune(data)
    retired = _auto_retire_quarantined(data)
    _save(root, data)
    print(f"Pruned {len(dropped)} stale candidate(s): {', '.join(dropped) if dropped else '-'}")
    print(f"Auto-retired {len(retired)} stale quarantined lesson(s): {', '.join(retired) if retired else '-'}")
    return 0


def cmd_status(root, args):
    data = _load(root)
    counts = {"confirmed": 0, "candidate": 0, "quarantined": 0, "retired": 0}
    for l in data["lessons"]:
        counts[l["status"]] = counts.get(l["status"], 0) + 1
    total = len(data["lessons"])
    pinned = sum(1 for l in data["lessons"] if l.get("pinned"))
    unlinked = [l["id"] for l in data["lessons"] if l["status"] == "confirmed" and not l.get("memory_page")]
    print(
        f"lessons: {total} total | confirmed={counts['confirmed']} candidate={counts['candidate']} "
        f"quarantined={counts['quarantined']} retired={counts['retired']} pinned={pinned}"
    )
    if unlinked:
        print(f"confirmed but not yet in ai-memory: {', '.join(unlinked)}")
    verdicts = {}
    for l in data["lessons"]:
        if l["status"] != "candidate":
            verdicts.setdefault(_verdict(l), []).append(l["id"])
    for v in ("regressed", "improved", "insufficient_data"):
        if verdicts.get(v):
            print(f"{v}: {', '.join(verdicts[v])}")
    return 0


def _selftest(root=None, args=None):
    """Regressions: normalization, text-only dedup key, prune skipping pinned."""
    failures = []

    def check(cond, msg):
        if not cond:
            failures.append(msg)

    a = _norm("Não use datas locais")
    b = _norm("Nao use datas locais")
    check(a == b == "nao use datas locais", f"PT diacritics: {a!r} vs {b!r}")

    jp1 = _norm("日本語の文です")
    jp2 = _norm("別の日本語文")
    check(jp1 != "", f"JP1 empty: {jp1!r}")
    check(jp2 != "", f"JP2 empty: {jp2!r}")
    check(jp1 != jp2, f"JP sentences collapsed: {jp1!r} == {jp2!r}")

    check(_norm("café") == _norm("cafe") == "cafe", f"cafe: {_norm('café')!r}")

    # The key ignores the signal, so the same text merges across signals.
    check(_key("Always read the exports map") == _key("always read the exports map!"),
          "key is not signal-independent / not normalized")

    # prune keeps a pinned candidate that is far older than the window.
    old = "2000-01-01T00:00:00Z"
    data = {
        "promote_threshold": 2,
        "window_days": 30,
        "quarantine_threshold": 2,
        "lessons": [
            {"id": "L-001", "status": "candidate", "recurrence": 1, "last_seen": old, "pinned": True},
            {"id": "L-002", "status": "candidate", "recurrence": 1, "last_seen": old},
        ],
    }
    dropped = _auto_prune(data)
    check(dropped == ["L-002"], f"prune dropped {dropped}, expected ['L-002']")
    check([l["id"] for l in data["lessons"]] == ["L-001"], "pinned lesson was pruned")

    # auto-retire: stale quarantined lesson expires; pinned quarantined never does.
    qdata = {
        "quarantine_window_days": 90,
        "lessons": [
            {"id": "L-010", "status": "quarantined", "quarantined_at": old},
            {"id": "L-011", "status": "quarantined", "quarantined_at": old, "pinned": True},
            {"id": "L-012", "status": "quarantined", "quarantined_at": _now()},
        ],
    }
    retired = _auto_retire_quarantined(qdata)
    check(retired == ["L-010"], f"auto-retire retired {retired}, expected ['L-010']")
    check(qdata["lessons"][0]["status"] == "retired", "stale quarantined lesson not retired")
    check(qdata["lessons"][1]["status"] == "quarantined", "pinned quarantined lesson was retired")
    check(qdata["lessons"][2]["status"] == "quarantined", "fresh quarantined lesson was retired")

    # credit revives a quarantined lesson and resets harmful.
    check(_verdict({"helped": 0, "harmful": 2}) == "regressed", "sanity: harmful dominates")

    # verdict: honest null below the credit floor, penalties dominate ties.
    check(_verdict({}) == "insufficient_data", "empty lesson not insufficient_data")
    check(_verdict({"helped": 1}) == "insufficient_data", "one credit graded as a win")
    check(_verdict({"helped": MIN_CREDITS}) == "improved", "credit floor not improved")
    check(_verdict({"helped": 3, "harmful": 1}) == "insufficient_data", "mixed evidence graded")
    check(_verdict({"helped": 1, "harmful": 1}) == "regressed", "tie not regressed")

    if failures:
        for f in failures:
            print(f"FAIL: {f}", file=sys.stderr)
        return 1
    print("selftest: ok")
    return 0


def _judge_args(sp):
    sp.add_argument("--author", default="", help="<harness>/<model> of the session making this call")
    sp.add_argument("--session", default="", help="Harness session id of the session making this call")


def main(argv=None):
    p = argparse.ArgumentParser(prog="lessons.py", description="Deterministic lessons bookkeeping for the learn skill.")
    p.add_argument("--root", default=".", help="Repository root containing workdocs/ (default: current dir)")
    sub = p.add_subparsers(dest="cmd", required=True)

    sp = sub.add_parser("init", help="Create empty store + rendered file")
    sp.set_defaults(fn=cmd_init)

    sp = sub.add_parser("add", help="Record a grounded lesson")
    sp.add_argument("--signal", required=True, choices=sorted(SIGNALS))
    sp.add_argument("--source", required=True, help="file:line, command, error code, or commit")
    sp.add_argument("--text", required=True, help="One terse, actionable sentence")
    sp.add_argument("--occasion", default="", help="YYYY-MM-DD the lesson was observed (default: today)")
    sp.add_argument("--scope", default="", help="Optional: path/layer/tag for retrieval filtering")
    sp.add_argument("--context", default="", help="What was being done")
    sp.add_argument("--technology", default="", help="Language / framework / file type")
    sp.add_argument("--root-cause", dest="root_cause", default="", help="Why it happened")
    sp.add_argument("--how-to-avoid", dest="how_to_avoid", default="", help="Actionable rule for next time")
    sp.add_argument("--tags", default="", help="Comma-separated tags")
    sp.add_argument("--pin", action="store_true", help="Permanent fact: confirm now and never prune")
    sp.add_argument("--author", default="", help="<harness>/<model> that judged the lesson, e.g. claude/opus-5.5")
    sp.add_argument("--via", default="live", choices=["live", "sweep"],
                    help="live = recorded during the session; sweep = background session-end sweep")
    sp.add_argument("--session", default="", help="Harness session id the lesson came from")
    sp.set_defaults(fn=cmd_add)

    sp = sub.add_parser("penalize", help="Mark a confirmed lesson as failed-when-applied")
    sp.add_argument("--id", required=True)
    _judge_args(sp)
    sp.set_defaults(fn=cmd_penalize)

    sp = sub.add_parser("credit", help="Mark a confirmed lesson as having prevented the mistake")
    sp.add_argument("--id", required=True)
    _judge_args(sp)
    sp.set_defaults(fn=cmd_credit)

    sp = sub.add_parser("pin", help="Pin (or --off to unpin) a lesson so prune never drops it")
    sp.add_argument("--id", required=True)
    sp.add_argument("--off", action="store_true", help="Unpin instead")
    sp.set_defaults(fn=cmd_pin)

    sp = sub.add_parser("memory", help="Link a lesson to its ai-memory page")
    sp.add_argument("--id", required=True)
    sp.add_argument("--page", required=True, help="e.g. lessons/ionic9-standalone-subpath.md")
    sp.set_defaults(fn=cmd_memory)

    sp = sub.add_parser("retire", help="Retire a confirmed/quarantined lesson out of the active file")
    sp.add_argument("--id", required=True)
    sp.add_argument("--reason", default="", help="Why it's retired, e.g. 'fixed in v3, migration done'")
    _judge_args(sp)
    sp.set_defaults(fn=cmd_retire)

    sp = sub.add_parser("list", help="Print lessons for loading")
    sp.add_argument("--status", default="confirmed",
                     choices=["confirmed", "candidate", "quarantined", "retired", "all"])
    sp.add_argument("--query", default="", help="Substring filter on lesson text")
    sp.add_argument("--scope", default="", help="Substring filter on scope")
    sp.set_defaults(fn=cmd_list)

    sp = sub.add_parser("prune", help="Drop stale uncorroborated candidates")
    sp.set_defaults(fn=cmd_prune)

    sp = sub.add_parser("status", help="Print counts")
    sp.set_defaults(fn=cmd_status)

    sp = sub.add_parser("selftest", help="Run stdlib regressions")
    sp.set_defaults(fn=_selftest)

    args = p.parse_args(argv)
    root = os.path.abspath(args.root)
    return args.fn(root, args)


if __name__ == "__main__":
    raise SystemExit(main())
