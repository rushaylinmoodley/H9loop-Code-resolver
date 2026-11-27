# Skill: First Look (Part 3)

## Objectives & Scope
Guide the learner through AST import tracing, function reference mapping, and detecting technical debt/docdrift in the storefront application.

## Verification Checklist
1. **Import Tracing**: Run `run_check("imports")`.
   - Most-imported module: `models` (imported by `app.py`, `tests/test_models.py`, `utils.py`).
   - Unimported modules: `middleware` (0 importers), test modules.
2. **Function Tracing**: Run `run_check("rename")` for `validate_email`.
   - 5 storefront files contain mentions: `models.py` (definition), `utils.py` (re-export), `app.py`, `api/routes.py`, `tests/test_models.py`.
   - Total mentions: 13.
3. **Dead Code Detection**: Run `run_check("middleware")`.
   - `storefront/api/middleware.py` is dead code (imported by 0 files).
4. **Docdrift Verification**: Run `run_check("docdrift")`.
   - Verify 4 critical discrepancies between documentation statements and actual code implementation:
     a. Documentation claims middleware runs before route handlers; code shows middleware is never imported.
     b. Documentation claims regex is duplicated in middleware; code has single constant or duplicate pattern.
     c. Documentation claims test_app.py covers process_order; code does not call process_order.
     d. Documentation claims rate limit 100 req/min; code has no clock/time window.

## Operational Rules
- Cite exact file names and line numbers retrieved from `run_check` or `inspect_workspace`.
- Do not speculate on code behavior without verified AST inspection.
