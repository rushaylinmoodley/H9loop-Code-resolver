# Skill: Helper Notes (Steps 5 and 6)

## Objectives & Scope
Configure isolated exploration subagents to preserve context window, and implement scratchpad file persistence across query sessions.

## Verification Checklist
1. **Step 5 — Explore Subagent**:
   - `agents.py`: Configure `AgentDefinition` for `"explore"` with restricted read-only tools: `tools=["Read", "Grep", "Glob"]`.
   - `main.py`: Wire `agents = build_explore_agent()`, add `"Agent"` to `allowed_tools`, configure `agents=agents`.
   - System Prompt: Add `explore_guidance` explaining when to delegate complex multi-file tracing to `explore`.
   - Context Isolation: Verify subagent does not inherit parent conversation history (explicit context passing).
   - Execute `run_check("subagent")` and verify `status: "PASS"`.
2. **Step 6 — Scratchpad Persistence**:
   - `main.py`: Load `scratch.md` if present; inject content into `<scratchpad>` prompt block.
   - Configure `scratchpad_instructions` prompting agent to record file paths, function locations, and insights.
   - Execute `run_check("notes")`: verify `scratch.md` exists and names >= 3 valid lab files.

## Operational Rules
- Check integer count of files named in `scratch.md` (minimum 3 required).
- Enforce read-only constraint on Explore subagent (no `Write`, `Edit`, or `Bash`).
