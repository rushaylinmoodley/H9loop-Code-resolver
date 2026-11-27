# Skill: Skill & Docs (Steps 7 and 8)

## Objectives & Scope
Complete the Claude Code `/explore` skill configuration with forked context execution, and verify the final documentation deliverables.

## Verification Checklist
1. **Step 7 — Claude Code Skill**:
   - Inspect `.claude/commands/explore.md`.
   - Ensure frontmatter contains:
     ```yaml
     ---
     context: fork
     allowed-tools: Read, Grep, Glob
     argument-hint: "What part of the codebase should I explore?"
     ---
     ```
   - Execute `run_check("skill")` and confirm all 3 frontmatter flags evaluate to `true` with `status: "PASS"`.
2. **Step 8 & Final Documentation Deliverables**:
   - Verify `explorer_output/Codebase_Summary.docx`:
     - Exactly 7 section headings (`headings_found == 7`).
     - Word count <= 1100 words (~2 pages).
   - Verify `explorer_output/infographic.html`:
     - Zero invalid/invented filenames (`names_not_in_lab == []`).
   - Verify `explorer_output/Lab04_CodeBase_Documentation.docx`:
     - Covers all 34 lab files (`files_covered == 34`).
     - Explicitly flags unused middleware (`middleware_flagged == true`).
     - Zero invented filenames (`names_not_in_lab == []`).
   - Execute `run_check("outputs")` and `run_check("final")`.

## Operational Rules
- Finish the coaching session only when all 14 checks and the entire Question Bank are green.
