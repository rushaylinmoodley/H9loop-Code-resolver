#!/usr/bin/env python3
"""STAND-IN checker for the H9loop Explorer Coach.

*** THIS IS NOT THE OFFICIAL explorer_check.py. ***
It was written from the check list in the assignment document so the coach
can be tested while the official file is missing. When you get the official
file, save it over this one (same name, same folder: coach/explorer_check.py).
Where this stand-in has to guess, its output says "standin_note".

Usage (from the lab folder):  python coach/explorer_check.py <check>
Checks: files imports rename middleware tests docdrift env rules outputs
        docs_tool subagent notes skill final all
Standard library only. Never prints secret values. Never changes a lab file
(it writes only coach/.storefront_hashes.json the first time it runs).
"""
import ast
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
import zipfile

LAB = os.environ.get("H9LOOP_LAB") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPECTED_FILES = 34
SKIP_DIRS = {"coach", "explorer_output", ".venv", "__pycache__", ".git"}
SKIP_FILES = {"scratch.md", ".env", ".mcp.json", "AGENTS.md", "PROJECT_DOCS.md"}
STAND = "STAND-IN checker: written from the assignment's check list, not the official file."


def p(*parts):
    return os.path.join(LAB, *parts)


def read(path):
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            return f.read()
    except OSError:
        return None


def code_only(text):
    """Python source without full-line comments."""
    return "\n".join(l for l in text.splitlines() if not l.strip().startswith("#"))


def lab_files():
    found = []
    for root, dirs, files in os.walk(LAB):
        rel_root = os.path.relpath(root, LAB).replace(os.sep, "/")
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and d != "__pycache__"]
        for f in files:
            rel = (f if rel_root == "." else rel_root + "/" + f)
            if rel in SKIP_FILES or f.endswith(".pyc"):
                continue
            found.append(rel)
    return sorted(found)


def storefront_sources():
    return [f for f in lab_files() if f.startswith("storefront/") and f.endswith(".py")]


def imports_map():
    """module -> set of files that import it (storefront only)."""
    mods = {os.path.splitext(os.path.basename(f))[0]: f for f in storefront_sources()
            if not f.endswith("__init__.py")}
    importers = {m: set() for m in mods}
    for f in storefront_sources():
        tree = ast.parse(read(p(f)) or "")
        for node in ast.walk(tree):
            names = []
            if isinstance(node, ast.ImportFrom) and node.module:
                names.append(node.module.split(".")[-1])
            elif isinstance(node, ast.Import):
                names += [a.name.split(".")[-1] for a in node.names]
            for n in names:
                if n in importers and mods[n] != f:
                    importers[n].add(f.replace("storefront/", ""))
    return importers


def hash_storefront():
    out = {}
    for f in lab_files():
        if f.startswith("storefront/"):
            with open(p(f), "rb") as fh:
                out[f] = hashlib.sha256(fh.read()).hexdigest()
    return out


# ------------------------------------------------------------------ checks
def check_files():
    files = lab_files()
    hashes = hash_storefront()
    store = p("coach", ".storefront_hashes.json")
    note = None
    changed = []
    if os.path.isfile(store):
        old = json.load(open(store))
        changed = sorted(k for k in set(old) | set(hashes) if old.get(k) != hashes.get(k))
    else:
        try:
            json.dump(hashes, open(store, "w"), indent=1)
            note = "First run: storefront hashes recorded as the 'unchanged' reference."
        except OSError:
            note = "Could not record storefront hashes."
    # the official count is 34 lab files; coach/ and explorer_output/ are not lab files
    ok = len(files) == EXPECTED_FILES
    status = "PASS" if ok and not changed else ("WARN" if ok else "FAIL")
    return {"check": "files", "status": status, "files_found": len(files), "files_expected": EXPECTED_FILES,
            "storefront_modified": changed, "note": note}


def check_imports():
    imp = imports_map()
    counts = {m: len(v) for m, v in imp.items()}
    most = max(counts.values()) if counts else 0
    return {"check": "imports", "status": "INFO",
            "importers": {m: sorted(v) for m, v in sorted(imp.items())},
            "most_imported": sorted(m for m, c in counts.items() if c == most),
            "imported_by_nobody": sorted(m for m, c in counts.items() if c == 0)}


def check_rename():
    hits = []
    for f in lab_files():
        if f.startswith("storefront/") and f.endswith(".py"):
            for i, line in enumerate((read(p(f)) or "").splitlines(), 1):
                if "validate_email" in line:
                    hits.append({"file": f.replace("storefront/", ""), "line": i})
    return {"check": "rename", "status": "INFO", "name": "validate_email",
            "files": sorted({h["file"] for h in hits}), "mentions": hits}


def check_middleware():
    users = sorted(f for f in lab_files() if f.startswith("storefront/") and f != "storefront/api/middleware.py"
                   and re.search(r"\bmiddleware\b", read(p(f)) or ""))
    return {"check": "middleware", "status": "INFO", "files_using_middleware": users,
            "imported_by_no_file": not users}


def check_tests():
    code = ("import sys,importlib,inspect,glob,os\n"
            "sys.path.insert(0,'.')\n"
            "passed=failed=0\n"
            "for f in sorted(glob.glob('tests/test_*.py')):\n"
            "    m=importlib.import_module('tests.'+os.path.basename(f)[:-3])\n"
            "    for n,fn in inspect.getmembers(m,inspect.isfunction):\n"
            "        if n.startswith('test_'):\n"
            "            try:\n"
            "                fn(); passed+=1\n"
            "            except Exception as e:\n"
            "                failed+=1; print('FAILED',n,e)\n"
            "print('RESULT',passed,failed)\n")
    try:
        r = subprocess.run([sys.executable, "-c", code], cwd=p("storefront"), capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired) as e:
        return {"check": "tests", "status": "FAIL", "error": str(e)}
    m = re.search(r"RESULT (\d+) (\d+)", r.stdout)
    if not m:
        return {"check": "tests", "status": "FAIL", "error": (r.stderr or r.stdout)[-300:]}
    passed, failed = int(m.group(1)), int(m.group(2))
    return {"check": "tests", "status": "PASS" if failed == 0 and passed == 13 else "FAIL",
            "passed": passed, "failed": failed, "expected": 13}


def check_docdrift():
    mw = check_middleware()
    mid = read(p("storefront", "api", "middleware.py")) or ""
    app_tests = read(p("storefront", "tests", "test_app.py")) or ""
    return {"check": "docdrift", "status": "INFO", "places": [
        {"doc_says": "authentication middleware runs before route handlers", "code_shows":
         "api/middleware.py is imported by no file" if mw["imported_by_no_file"] else "middleware is used",
         "agree": not mw["imported_by_no_file"]},
        {"doc_says": "regex pattern is duplicated in middleware", "code_shows":
         "one shared BEARER_TOKEN_PATTERN" if "BEARER_TOKEN_PATTERN =" in mid else "duplicated pattern",
         "agree": "BEARER_TOKEN_PATTERN =" not in mid},
        {"doc_says": "test_app.py covers process_order", "code_shows":
         "test_app.py does not call process_order" if "process_order" not in app_tests.replace("import", "") else "it does",
         "agree": "process_order" in app_tests.replace("import", "")},
        {"doc_says": "rate limit 100 requests per minute", "code_shows":
         "rate_limit_check has no clock or window" if "time" not in mid else "has time handling",
         "agree": "time" in mid},
    ], "standin_note": "Four places checked; the official checker lists five."}


def check_env():
    env = read(p(".env"))
    gi = read(p(".gitignore")) or ""
    names = []
    if env is not None:
        names = [l.split("=", 1)[0].strip() + "=***" for l in env.splitlines()
                 if l.strip() and not l.strip().startswith("#") and "=" in l]
    key_line = env is not None and re.search(r"^ANTHROPIC_API_KEY=(?!your_api_key_here)\S+", env, re.M) is not None
    ignored = any(l.strip() in (".env", "/.env") for l in gi.splitlines())
    leaked = []
    for f in lab_files():
        if f.endswith((".png", ".docx", ".zip")):
            continue
        t = read(p(f)) or ""
        if re.search(r"sk-ant-[A-Za-z0-9_\-]{8,}", t):
            leaked.append(f)
    ok = env is not None and key_line and ignored and not leaked
    return {"check": "env", "status": "PASS" if ok else "FAIL", "env_file_exists": env is not None,
            "names": names, "key_line_set": bool(key_line), "env_in_gitignore": ignored,
            "key_found_in_other_files": leaked}


def check_rules():
    cands = [f for f in ("AGENTS.md", "CLAUDE.md") if os.path.isfile(p(f))]
    cands += [os.path.relpath(x, LAB).replace(os.sep, "/") for x in glob.glob(p(".claude", "rules", "*.md"))]
    need = ["Glob", "Grep", "Read", "not found"]
    best, best_missing = None, need
    for f in cands:
        t = read(p(f)) or ""
        missing = [n for n in need if n.lower() not in t.lower()]
        if len(missing) < len(best_missing):
            best, best_missing = f, missing
    return {"check": "rules", "status": "PASS" if best and not best_missing else "FAIL",
            "file": best, "missing_terms": best_missing if cands else need, "files_looked_at": cands}


def docx_text(path):
    with zipfile.ZipFile(path) as z:
        xml = z.read("word/document.xml").decode("utf-8", "replace")
    paras = re.findall(r"<w:p[ >].*?</w:p>", xml, re.S)
    out = []
    for para in paras:
        style = re.search(r'<w:pStyle w:val="([^"]+)"', para)
        text = "".join(re.findall(r"<w:t[^>]*>([^<]*)</w:t>", para))
        out.append((style.group(1) if style else "", text))
    return out


def check_outputs():
    d = p("explorer_output")
    res = {"check": "outputs", "standin_note": "Official heading names are unknown to this stand-in: it only counts headings."}
    problems = []
    doc = os.path.join(d, "Codebase_Summary.docx")
    if not os.path.isfile(doc):
        problems.append("Codebase_Summary.docx missing")
    else:
        paras = docx_text(doc)
        heads = [t for s, t in paras if s.lower().startswith("heading") and t.strip()]
        words = sum(len(t.split()) for _, t in paras)
        res.update(headings_found=len(heads), headings_expected=7, word_count=words)
        if len(heads) != 7:
            problems.append("headings_missing_or_extra: found %d, expected 7" % len(heads))
        if words > 1100:
            problems.append("summary longer than about 2 pages (%d words)" % words)
    info = os.path.join(d, "infographic.html")
    if not os.path.isfile(info):
        problems.append("infographic.html missing")
    else:
        html = read(info) or ""
        known = {os.path.basename(f) for f in lab_files()} | set(lab_files())
        names = set(re.findall(r"\b[\w./-]+\.(?:py|md|txt|json|example)\b", html))
        bad = sorted(n for n in names if n not in known and os.path.basename(n) not in known)
        res["names_not_in_lab"] = bad
        if bad:
            problems.append("names_not_in_lab")
    res["problems"] = problems
    res["status"] = "PASS" if not problems else "FAIL"
    return res


def check_docs_tool():
    main = code_only(read(p("main.py")) or "")
    sdk = bool(re.search(r"=\s*create_sdk_mcp_server\(", main)) and "mcp_servers" in main and "lookup_docs" in main
    mcp = os.path.isfile(p(".mcp.json")) and "docs" in (read(p(".mcp.json")) or "")
    pd = os.path.isfile(p("PROJECT_DOCS.md"))
    return {"check": "docs_tool", "status": "PASS" if (sdk or mcp or pd) else "FAIL",
            "sdk_wired": sdk, "mcp_json_lists_docs": mcp, "project_docs_md": pd}


def check_subagent():
    found = []
    for f in glob.glob(p(".claude", "agents", "*.md")):
        t = read(f) or ""
        m = re.search(r"^tools:\s*(.+)$", t, re.M)
        if m:
            tools = sorted(x.strip() for x in m.group(1).split(","))
            found.append({"file": os.path.relpath(f, LAB).replace(os.sep, "/"), "tools": tools,
                          "read_only": tools == ["Glob", "Grep", "Read"]})
    for f in glob.glob(p(".codex", "agents", "*.toml")):
        t = read(f) or ""
        found.append({"file": os.path.relpath(f, LAB).replace(os.sep, "/"), "tools": [],
                      "read_only": "read-only" in t})
    ag = code_only(read(p("agents.py")) or "")
    m = re.search(r"tools\s*=\s*\[([^\]]*)\]", ag)
    if m:
        tools = sorted(x.strip().strip("'\"") for x in m.group(1).split(",") if x.strip())
        found.append({"file": "agents.py", "tools": tools, "read_only": tools == ["Glob", "Grep", "Read"]})
    ok = any(x["read_only"] for x in found) and all(x["read_only"] for x in found)
    return {"check": "subagent", "status": "PASS" if ok else "FAIL", "helpers": found}


def check_notes():
    t = read(p("scratch.md"))
    if t is None:
        return {"check": "notes", "status": "FAIL", "scratch_exists": False, "files_named": []}
    known = {os.path.basename(f) for f in lab_files()}
    named = sorted({n for n in re.findall(r"[\w./-]+\.(?:py|md|txt)", t) if os.path.basename(n) in known})
    return {"check": "notes", "status": "PASS" if len(named) >= 3 else "FAIL",
            "scratch_exists": True, "files_named": named, "needed": 3}


def check_skill():
    t = read(p(".claude", "commands", "explore.md")) or ""
    m = re.match(r"^---\s*\n(.*?)\n---", t, re.S)
    block = m.group(1) if m else ""
    lines = [l for l in block.splitlines() if not l.strip().startswith("#")]
    body = "\n".join(lines)
    has = {"context_fork": re.search(r"^context:\s*fork\s*$", body, re.M) is not None,
           "allowed_tools": re.search(r"^allowed-tools:\s*.+$", body, re.M) is not None,
           "argument_hint": re.search(r"^argument-hint:\s*.+$", body, re.M) is not None}
    return {"check": "skill", "status": "PASS" if all(has.values()) else "FAIL", **has}


def check_final():
    doc = p("explorer_output", "Lab04_CodeBase_Documentation.docx")
    if not os.path.isfile(doc):
        return {"check": "final", "status": "FAIL", "problems": ["Lab04_CodeBase_Documentation.docx missing"]}
    text = " ".join(t for _, t in docx_text(doc))
    files = lab_files()
    missing = [f for f in files if os.path.basename(f) not in text and f not in text]
    flagged = bool(re.search(r"middleware", text, re.I) and re.search(r"unused|not (?:imported|used)|never (?:imported|used)|imported by no", text, re.I))
    known = {os.path.basename(f) for f in files}
    claimed = set(re.findall(r"\b[\w-]+\.(?:py|md|txt)\b", text))
    invented = sorted(n for n in claimed if n not in known and n not in ("explorer_check.py",))
    problems = []
    if missing:
        problems.append("files_missing")
    if not flagged:
        problems.append("unused middleware not flagged")
    if invented:
        problems.append("names_not_in_lab")
    return {"check": "final", "status": "PASS" if not problems else "FAIL", "files_covered": len(files) - len(missing),
            "files_total": len(files), "files_missing": missing, "names_not_in_lab": invented,
            "middleware_flagged": flagged, "problems": problems}


CHECKS = {"files": check_files, "imports": check_imports, "rename": check_rename, "middleware": check_middleware,
          "tests": check_tests, "docdrift": check_docdrift, "env": check_env, "rules": check_rules,
          "outputs": check_outputs, "docs_tool": check_docs_tool, "subagent": check_subagent,
          "notes": check_notes, "skill": check_skill, "final": check_final}


def main(argv):
    which = argv[1] if len(argv) > 1 else ""
    if which == "all":
        results = {}
        for name, fn in CHECKS.items():
            try:
                results[name] = fn()
            except Exception as e:  # a broken check must not hide the others
                results[name] = {"check": name, "status": "FAIL", "error": str(e)[:200]}
        counts = {}
        for r in results.values():
            counts[r["status"]] = counts.get(r["status"], 0) + 1
        out = {"check": "all", "status": "PASS" if set(counts) <= {"PASS", "INFO"} else "FAIL",
               "counts": counts, "checks": results, "stand_in": STAND}
    elif which in CHECKS:
        out = CHECKS[which]()
        out["stand_in"] = STAND
    else:
        out = {"check": which, "status": "FAIL", "error": "unknown check", "valid": sorted(CHECKS) + ["all"]}
    print(json.dumps(out, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
