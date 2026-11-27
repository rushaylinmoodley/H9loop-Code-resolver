# Skill: Orient & Configure (Steps 0 to 2)

## Objectives & Scope
Orient the learner in the workspace layout, CLAUDE.md modular hierarchy, Python virtual environment, and secure environment configuration.

## Verification Checklist
1. **Step 0 — Orientation**:
   - Inspect `CLAUDE.md` and verify `@import .claude/conventions.md`.
   - Verify 34 files in lab layout: agent source (`main.py`, `agents.py`, `tools.py`, `data.py`, `prompts/`) and storefront (`storefront/`).
2. **Step 1 — Virtual Environment**:
   - Verify Python runtime >= 3.10.
   - Confirm virtual environment creation (`.venv`) or active Python environment.
3. **Step 2 — Configuration & POPIA / Secret Security**:
   - Execute `run_check("env")`.
   - Confirm `.env` exists with valid `ANTHROPIC_API_KEY` placeholder or actual key.
   - Confirm `.env` is listed in `.gitignore`.
   - Confirm ZERO API keys leaked across any source, markdown, or doc files (`key_found_in_other_files: []`).
   - Strict POPIA rule: Never log, echo, or transmit personal data or raw API keys in coach output. Mask all keys as `***`.

## Operational Rules
- Never proceed past Step 2 if `run_check("env")` reports `status: "FAIL"`.
