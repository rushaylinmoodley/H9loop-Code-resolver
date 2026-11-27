# Skill: Tool Choice (Step 3)

## Objectives & Scope
Observe and enforce built-in tool selection logic (`Glob`, `Grep`, `Read`, `Edit`, `Write`) during codebase exploration queries.

## Verification Checklist
1. **Tool Selection Principles**:
   - `Glob`: Finding files by pattern (e.g. `**/test_*.py`). Never use Grep or Read for file finding.
   - `Grep`: Searching file contents for text/regex (e.g. `validate_email`).
   - `Read`: Inspecting complete or sliced file contents once located.
   - `Edit`: Precise replacement when target string is unique.
   - Non-unique anchor fallback: When `Edit` fails due to ambiguous target lines (e.g., duplicated regex in `middleware.py`), fall back to `Read` + `Write`.
2. **Interactive Query Bank**:
   - Query 1: Find test files (`Glob`).
   - Query 2: Find callers (`Grep`).
   - Query 3: Trace re-exported function (`Grep` -> `Read` models -> `Read` utils -> `Grep` callers).
   - Query 4: Edit fallback on non-unique regex text.
   - Query 5: Technical debt query without documentation tool (observing failure mode).
   - Query 6: Architecture overview query.

## Operational Rules
- Mark each question in `question_results` as PASS only when the learner demonstrates or executes the correct tool choice.
