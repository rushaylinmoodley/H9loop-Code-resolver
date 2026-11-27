import { ProgressBlock } from '../types/coach';

export const INITIAL_PROGRESS_BLOCK: ProgressBlock = {
  current_step: 'Step 0 — Open the lab folder and explore',
  os: 'Linux (POSIX)',
  checklist_status: {
    step_0_orient: 'IN_PROGRESS',
    step_1_venv: 'PENDING',
    step_2_configure: 'PENDING',
    step_3_tool_choice: 'PENDING',
    step_4_mcp_docs: 'PENDING',
    step_5_subagent: 'PENDING',
    step_6_scratchpad: 'PENDING',
    step_7_skill: 'PENDING',
    step_8_outputs: 'PENDING',
    final_documentation: 'PENDING',
  },
  question_results: {
    q1_find_tests_glob: 'UNATTEMPTED',
    q2_find_callers_grep: 'UNATTEMPTED',
    q3_trace_reexport: 'UNATTEMPTED',
    q4_edit_fallback: 'UNATTEMPTED',
    q5_tech_debt_docs: 'UNATTEMPTED',
    q6_architecture_overview: 'UNATTEMPTED',
  },
  last_tool_output: {
    tool: 'run_check',
    check: 'files',
    status: 'PASS',
    files_found: 34,
    files_expected: 34,
  },
};

export const CHECKLIST_STEPS = [
  {
    id: 'step_0_orient',
    name: 'Step 0 — Open lab folder & examine CLAUDE.md hierarchy',
    desc: 'Verify lab folder layout, @import .claude/conventions.md modular organization, and storefront codebase structure.',
    checkKey: 'files',
    skill: 'skill-orient-configure.md',
  },
  {
    id: 'step_1_venv',
    name: 'Step 1 — Create Python virtual environment (.venv)',
    desc: 'Verify Python 3.10+ runtime and isolated virtual environment configuration.',
    checkKey: 'files',
    skill: 'skill-orient-configure.md',
  },
  {
    id: 'step_2_configure',
    name: 'Step 2 — Configure environment and verify POPIA / secret hygiene',
    desc: 'Copy .env.example to .env, set API key, ensure .env is in .gitignore, verify zero key leaks.',
    checkKey: 'env',
    skill: 'skill-orient-configure.md',
  },
  {
    id: 'step_3_tool_choice',
    name: 'Step 3 — Run starter code & observe built-in tool selection',
    desc: 'Verify Glob (files by name pattern), Grep (file contents), Read (targeted inspection), and Edit fallback to Read+Write.',
    checkKey: 'tests',
    skill: 'skill-tool-choice.md',
  },
  {
    id: 'step_4_mcp_docs',
    name: 'Step 4 — Add MCP documentation tool (lookup_docs)',
    desc: 'Wire create_sdk_mcp_server, allowed_tools, mcp_servers, system prompt guidance, and enhanced tool description.',
    checkKey: 'docs_tool',
    skill: 'skill-docs-tool.md',
  },
  {
    id: 'step_5_subagent',
    name: 'Step 5 — Define Explore subagent with read-only sandbox',
    desc: 'Configure AgentDefinition with tools=["Read", "Grep", "Glob"], context isolation, and delegation guidance in main.py.',
    checkKey: 'subagent',
    skill: 'skill-helper-notes.md',
  },
  {
    id: 'step_6_scratchpad',
    name: 'Step 6 — Add scratchpad persistence (scratch.md)',
    desc: 'Inject scratch.md into prompt, instruct agent to record key findings, bridge context degradation.',
    checkKey: 'notes',
    skill: 'skill-helper-notes.md',
  },
  {
    id: 'step_7_skill',
    name: 'Step 7 — Configure Claude Code /explore skill with forked context',
    desc: 'Complete .claude/commands/explore.md frontmatter: context: fork, allowed-tools, argument-hint.',
    checkKey: 'skill',
    skill: 'skill-skill-docs.md',
  },
  {
    id: 'step_8_outputs',
    name: 'Step 8 — Generate Codebase_Summary.docx (7 headings) & infographic',
    desc: 'Verify Codebase_Summary.docx has exactly 7 headings (<=1100 words) and infographic.html has only valid lab files.',
    checkKey: 'outputs',
    skill: 'skill-skill-docs.md',
  },
  {
    id: 'final_documentation',
    name: 'Final — Lab04_CodeBase_Documentation.docx & Full Lab Sign-off',
    desc: 'Verify documentation covers all 34 lab files, explicitly flags unused middleware, and checklist + question bank are all green.',
    checkKey: 'final',
    skill: 'skill-skill-docs.md',
  },
];

export const QUESTION_BANK_ITEMS = [
  {
    id: 'q1_find_tests_glob',
    title: 'Question 1: Find test files across codebase',
    query: 'Find all test files in the codebase.',
    expectedTool: 'Glob',
    why: 'Glob is the correct tool for finding files by name pattern (e.g. **/test_*.py). Grep or Read must not be used for file searching.',
    examTask: 'Task 2.5: Select and apply built-in tools effectively',
  },
  {
    id: 'q2_find_callers_grep',
    title: 'Question 2: Find all callers of validate_email',
    query: 'Where is validate_email called in the codebase?',
    expectedTool: 'Grep',
    why: 'Grep searches file contents for patterns. Glob only matches file paths.',
    examTask: 'Task 2.5: Search file contents using Grep',
  },
  {
    id: 'q3_trace_reexport',
    title: 'Question 3: Trace re-exported function',
    query: 'Trace validate_email from its definition through re-exports to its callers.',
    expectedTool: 'Incremental Tracing (Grep -> Read models.py -> Read utils.py -> Grep callers)',
    why: 'Defined in models.py, re-exported in utils.py, called in app.py and api/routes.py. Incremental discovery prevents full-context pollution.',
    examTask: 'Task 2.5 & 5.4: Function tracing and context management',
  },
  {
    id: 'q4_edit_fallback',
    title: 'Question 4: Edit fallback on non-unique regex text',
    query: 'Extract duplicate BEARER_TOKEN_PATTERN in middleware.py.',
    expectedTool: 'Read + Write fallback',
    why: 'When anchor text appears in multiple locations, Edit fails because it requires unique anchors. The agent must fall back to Read + Write.',
    examTask: 'Task 2.5: Handle Edit tool failure modes',
  },
  {
    id: 'q5_tech_debt_docs',
    title: 'Question 5: Identify known technical debt',
    query: 'What technical debt items are documented and what are their priorities?',
    expectedTool: 'lookup_docs (MCP)',
    why: 'Technical debt, architecture decisions, and priorities live in documentation (PROJECT_DOCS.md / MCP server), not in raw source code.',
    examTask: 'Task 2.1 & 2.4: MCP server integration and tool descriptions',
  },
  {
    id: 'q6_architecture_overview',
    title: 'Question 6: High-level architecture and import flow',
    query: 'How do imports flow through the storefront codebase? Which module is most imported?',
    expectedTool: 'Agent (Explore subagent) or AST import analysis',
    why: 'Delegating deep multi-file analysis to an isolated subagent prevents context degradation in the main coordinator agent.',
    examTask: 'Task 1.3: Configure subagent invocation and context passing',
  },
];

export const CHECKS_METADATA: Record<string, { title: string; category: string; description: string }> = {
  files: {
    title: 'Lab Files & Storefront Baseline',
    category: 'Integrity',
    description: 'Verifies exactly 34 lab files exist and tracks SHA-256 hashes of storefront/ to detect regressions.',
  },
  imports: {
    title: 'AST Import Flow Graph',
    category: 'Architecture',
    description: 'Parses Python ASTs across storefront/ to identify most-imported modules and unimported dead code.',
  },
  rename: {
    title: 'Function Reference Tracing',
    category: 'Code Analysis',
    description: 'Tracks all 13 occurrences of validate_email across 5 storefront files (models, utils, app, routes, tests).',
  },
  middleware: {
    title: 'Unused Middleware Detection',
    category: 'Dead Code',
    description: 'Audits storefront/api/middleware.py and verifies it is imported by zero modules.',
  },
  tests: {
    title: 'Storefront Unit Tests',
    category: 'Test Suite',
    description: 'Executes all test functions in storefront/tests/test_*.py. Requires 13 passed, 0 failed.',
  },
  docdrift: {
    title: 'Documentation vs Code Drift',
    category: 'Doc Drift',
    description: 'Checks 4 discrepancies where documentation contradicts actual code implementation.',
  },
  env: {
    title: 'Environment & POPIA Hygiene',
    category: 'Security',
    description: 'Verifies .env presence, ANTHROPIC_API_KEY, .gitignore exclusion, and zero plain secret leaks.',
  },
  rules: {
    title: 'CLAUDE.md / Agent Rules',
    category: 'Standards',
    description: 'Ensures CLAUDE.md or rules files document tool selection (Glob, Grep, Read, not found).',
  },
  outputs: {
    title: 'Deliverable: Codebase Summary & Infographic',
    category: 'Deliverables',
    description: 'Verifies Codebase_Summary.docx has exactly 7 headings (<=1100 words) and infographic.html uses valid files.',
  },
  docs_tool: {
    title: 'MCP Docs Tool Integration',
    category: 'Agent SDK',
    description: 'Validates create_sdk_mcp_server, lookup_docs wiring in main.py, and .mcp.json / PROJECT_DOCS.md.',
  },
  subagent: {
    title: 'Explore Subagent Read-Only Sandbox',
    category: 'Agent SDK',
    description: 'Verifies subagent definition restricts tools to ["Glob", "Grep", "Read"] for context isolation.',
  },
  notes: {
    title: 'Scratchpad Persistence',
    category: 'Context Memory',
    description: 'Verifies scratch.md exists and names at least 3 valid lab files to bridge session boundaries.',
  },
  skill: {
    title: 'Claude Code /explore Skill',
    category: 'Skill Config',
    description: 'Verifies .claude/commands/explore.md frontmatter: context: fork, allowed-tools, argument-hint.',
  },
  final: {
    title: 'Deliverable: Final Codebase Documentation',
    category: 'Deliverables',
    description: 'Verifies Lab04_CodeBase_Documentation.docx covers all 34 files, flags unused middleware, 0 invented names.',
  },
};
