# Skill: Docs Tool (Step 4)

## Objectives & Scope
Integrate an in-process MCP documentation server (`create_sdk_mcp_server`) and configure tool descriptions and system prompts to ensure reliable model tool selection.

## Verification Checklist
1. **Tool Definition**:
   - `tools.py`: Replace vague `"Search documentation."` with an enhanced description specifying domain (architecture decisions, API contracts, tech debt), structured return object, difference from `Grep`, and example queries.
2. **Server Wiring**:
   - `main.py`: Instantiate `create_sdk_mcp_server(name="docs", version="1.0.0", tools=[lookup_docs])`.
   - Add `"mcp__docs__lookup_docs"` to `allowed_tools`.
   - Pass `mcp_servers={"docs": docs_server}` in `ClaudeAgentOptions`.
3. **Prompt Guidance**:
   - Add `mcp_tool_guidance` to system prompt so the model is not biased toward `Grep` for documentation questions.
4. **Validation**:
   - Execute `run_check("docs_tool")` and verify `status: "PASS"`.

## Operational Rules
- Explain why both the tool description AND system prompt guidance must work together to overcome model tool bias.
