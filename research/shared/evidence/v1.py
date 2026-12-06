#!/usr/bin/env python3
"""Version 1 evidence contract. Structural checks, not historical verification."""
import re
from pathlib import Path
import yaml

ACCESS = {"not_read", "from_notes", "abstract_read", "reference_work",
          "sections_read", "full_text_read", "figures_checked", "original_verified"}
DIRECT = {"full_text_read", "figures_checked", "original_verified"}
HISTORY = {"documented", "estimate", "interpretation"}
MODEL = {"game_assumption", "game_result"}
STATUSES = {"supported", "partly_supported", "unverified", "unsupported", "open"}
RELATIONS = {"supports", "bounds", "challenges", "contextualizes"}
ID = r"[a-z0-9_]+(?:\.[a-z0-9_]+)+"
# Stricter than legacy LINE_COMMENT_RE: also strip // after digits or quotes.
# Keep https:// intact (letter before //). Legacy Week 2 regex is unchanged.
V1_LINE_COMMENT_RE = re.compile(r"(^|[\s;{}(),\"'])//[^\n]*", re.M)
V1_LINE_COMMENT_AFTER_DIGIT_RE = re.compile(r"(?<=[0-9])//[^\n]*", re.M)
HTML_COMMENT_RE = re.compile(r"<!--.*?-->", re.S)

class StrictLoader(yaml.SafeLoader):
    """Reject duplicate YAML keys instead of silently accepting the last one."""

def mapping(loader, node):
    out = {}
    for key_node, value_node in node.value:
        key = loader.construct_object(key_node)
        if not isinstance(key, str):
            raise ValueError("mapping keys must be strings")
        if key in out:
            raise ValueError(f"duplicate mapping key {key}")
        out[key] = loader.construct_object(value_node)
    return out

StrictLoader.add_constructor(yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, mapping)

def nonempty(x):
    return isinstance(x, str) and bool(x.strip())

def strip_line_comments_v1(text):
    text = V1_LINE_COMMENT_RE.sub(lambda m: m.group(1), text)
    return V1_LINE_COMMENT_AFTER_DIGIT_RE.sub("", text)

def strip_js_comments_v1(html_text):
    """HTML with JS line/block comments removed; v1-only, does not change legacy."""
    from legacy import SCRIPT_RE, BLOCK_COMMENT_RE
    def clean(m):
        body = strip_line_comments_v1(BLOCK_COMMENT_RE.sub("", m.group(2)))
        return m.group(1) + body + m.group(3)
    return SCRIPT_RE.sub(clean, html_text)

def scoped_file(root, week, path, allowed):
    if not nonempty(path) or "\\" in path or Path(path).is_absolute():
        raise ValueError("invalid repository-relative path")
    parts = path.split("/")
    if any(p in {"", ".", ".."} for p in parts) or len(parts) < 3:
        raise ValueError("invalid repository-relative path")
    if parts[0] not in allowed or parts[1] != week:
        raise ValueError("binding outside week scope")
    target = root / path
    if not target.resolve().is_relative_to((root / parts[0] / week).resolve()):
        raise ValueError("binding outside week scope")
    if not target.is_file():
        raise ValueError("binding file missing")
    return target

def validate(root, week, data):
    """Return errors and coverage counts. A malformed record fails closed."""
    from legacy import norm, SCRIPT_RE, BLOCK_COMMENT_RE
    errors = []
    counts = {"sources": 0, "readings": 0, "claims": 0, "unread_history": 0}
    def fail(where, message):
        errors.append(f"{where}: {message}")
    def records(name, kind):
        rows = data.get(name)
        out = {}
        if not isinstance(rows, list) or not rows:
            fail(name, "expected nonempty list")
            return out
        for i, row in enumerate(rows):
            where = f"{name}[{i}]"
            if not isinstance(row, dict):
                fail(where, "expected mapping")
                continue
            ident = row.get("id")
            if not isinstance(ident, str) or not re.fullmatch(fr"w{week}\.{kind}\.{ID}", ident):
                fail(where, "invalid or cross-week identifier")
                continue
            if ident in out:
                fail(where, "duplicate id")
                continue
            out[ident] = row
        counts[name] = len(out)
        return out
    def required(row, fields, where):
        for f in fields:
            if not nonempty(row.get(f)):
                fail(where, f"missing {f}")
    if not isinstance(data, dict) or data.get("schema_version") != "1.0" or data.get("week") != week:
        return ["expected schema_version '1.0' and matching quoted week"], counts
    sources = records("sources", "source")
    readings = records("readings", "reading")
    claims = records("claims", "claim")
    for ident, s in sources.items():
        required(s, ("title", "author", "edition", "identifier"), ident)
    for ident, rd in readings.items():
        required(rd, ("source", "locator", "reader", "read_on"), ident)
        if not isinstance(rd.get("source"), str) or rd["source"] not in sources:
            fail(ident, "unknown source")
        if not isinstance(rd.get("access"), str) or rd["access"] not in ACCESS:
            fail(ident, "invalid access")
        date = rd.get("read_on")
        try:
            from datetime import date as Date
            if not nonempty(date) or Date.fromisoformat(date).isoformat() != date:
                raise ValueError
        except (TypeError, ValueError):
            fail(ident, "read_on must be quoted YYYY-MM-DD")
    used = set()
    for ident, c in claims.items():
        required(c, ("statement", "scope", "limits"), ident)
        layer, status = c.get("layer"), c.get("status")
        if not isinstance(layer, str) or layer not in HISTORY | MODEL | {"unsourced"}:
            fail(ident, "invalid layer")
            continue
        if not isinstance(status, str) or (layer in HISTORY and status not in STATUSES) or (layer in MODEL and status != "labelled") or (layer == "unsourced" and status != "unsupported"):
            fail(ident, "invalid layer/status combination")
        if layer == "unsourced" and not nonempty(c.get("searched")):
            fail(ident, "unsourced claim needs search record")
        links = c.get("evidence", [])
        if not isinstance(links, list):
            fail(ident, "evidence must be a list")
            links = []
        supporting, direct = False, False
        for link in links:
            if not isinstance(link, dict):
                fail(ident, "invalid evidence relationship")
                continue
            rid, rel = link.get("reading"), link.get("relation")
            if not isinstance(rid, str) or rid not in readings:
                fail(ident, "unknown reading")
                continue
            used.add(rid)
            if not isinstance(rel, str) or rel not in RELATIONS:
                fail(ident, "invalid evidence relation")
                continue
            required(link, ("proposition",), ident)
            access = readings[rid].get("access")
            if rel == "supports" and nonempty(link.get("proposition")) and isinstance(access, str):
                supporting |= access in DIRECT | {"sections_read", "abstract_read", "reference_work"}
                direct |= access in DIRECT
        if layer in HISTORY and not supporting:
            counts["unread_history"] += 1
        if status == "supported" and not direct:
            fail(ident, "supported requires claim-specific directly read supporting evidence")
        if status == "partly_supported" and not supporting:
            fail(ident, "partly_supported requires claim-specific supporting evidence")
        bindings = c.get("bindings", [])
        if not isinstance(bindings, list):
            fail(ident, "bindings must be a list")
            bindings = []
        code, page = False, False
        for bd in bindings:
            if not isinstance(bd, dict) or bd.get("kind") not in ("code", "page") or not nonempty(bd.get("anchor")):
                fail(ident, "invalid binding")
                continue
            kind = bd["kind"]
            try:
                target = scoped_file(root, week, bd.get("path"), {"projects"} if kind == "code" else {"projects", "research", "guides"})
                # Only registry.yml (and aliases) is forbidden — other evidence/ notes may bind.
                registry = root / "research" / week / "evidence" / "registry.yml"
                if registry.is_file() and target.exists() and (
                    target.resolve() == registry.resolve() or registry.samefile(target)
                ):
                    raise ValueError("registry cannot bind to itself")
                raw = target.read_text(encoding="utf-8")
                if target.suffix == ".html":
                    raw = strip_js_comments_v1(raw)
                    raw = HTML_COMMENT_RE.sub("", raw)
                    if kind == "code":
                        raw = "\n".join(m.group(2) for m in SCRIPT_RE.finditer(raw))
                elif target.suffix == ".js":
                    raw = strip_line_comments_v1(BLOCK_COMMENT_RE.sub("", raw))
                elif kind == "page":
                    # Research/guide Markdown (and other page targets) may hide text in HTML comments.
                    raw = HTML_COMMENT_RE.sub("", raw)
                if kind == "code" and target.suffix not in {".js", ".html"}:
                    raise ValueError("code binding must target JS or HTML")
                if (bd["anchor"] not in raw if kind == "code" else norm(bd["anchor"]) not in norm(raw)):
                    raise ValueError("anchor not found")
                if kind == "code":
                    code = True
                if kind == "page" and bd["path"].startswith(f"projects/{week}/") and target.suffix == ".html":
                    page = True
            except (OSError, ValueError) as exc:
                fail(ident, str(exc))
        if layer == "game_assumption" and not code:
            fail(ident, "game assumption requires a code binding")
        if layer in MODEL and not page:
            fail(ident, "model claim requires player-page binding")
    # A reading may be retained as discovery debt before it is used; report, not fail.
    counts["unused_readings"] = len(set(readings) - used)
    return errors, counts

def check(root, week):
    path = root / "research" / week / "evidence" / "registry.yml"
    try:
        data = yaml.load(path.read_text(encoding="utf-8"), Loader=StrictLoader)
        errors, counts = validate(root, week, data)
    except (OSError, yaml.YAMLError, ValueError, TypeError) as exc:
        errors, counts = [str(exc)], {}
    print(f"week {week} v1.0: {counts}")
    for err in errors:
        print("ERROR " + err)
    print("FAILED" if errors else "all checked (structure only)")
    return int(bool(errors))
