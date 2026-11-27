# Skill: Prepare (Part 1 and Baseline)

## Objectives & Scope
Guide the learner through environment preparation, system verification, and establishing a zero-regression baseline for the H9Loop Explorer lab.

## Verification Checklist
1. **Python Version**: Confirm runtime is Python 3.10+ using `sys.version_info`.
2. **File Integrity**: Confirm exactly 34 lab files exist using `run_check("files")`.
3. **Storefront Baseline**: Calculate and record SHA-256 hashes for all `storefront/` source files in `coach/.storefront_hashes.json`.
4. **Test Suite Baseline**: Execute `run_check("tests")` and confirm integer results:
   - `passed`: 13
   - `failed`: 0
   - `expected`: 13

## Operational Rules
- Never use qualitative words (e.g. "looks good", "clean"). State exact integer values: "Test count: 13 passed, 0 failed."
- If file count != 34, list missing or extraneous files using `inspect_workspace`.
- If storefront files have been modified from starter state without backup, trigger 4-phase gate to restore.
