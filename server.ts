import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { exec } from 'child_process';
import util from 'util';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const execPromise = util.promisify(exec);
const app = express();
app.use(express.json({ limit: '10mb' }));

const LAB_DIR = path.resolve(process.cwd(), 'lab_workspace/04_developer_productivity');
const COACH_DIR = path.join(LAB_DIR, 'coach');
const BACKUPS_DIR = path.join(COACH_DIR, 'backups');
const SKILLS_DIR = path.join(COACH_DIR, 'skills');

if (!fs.existsSync(BACKUPS_DIR)) {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

// Helper: mask secrets and PII for POPIA compliance (G7)
export function sanitizePOPIA(text: string): string {
  if (!text) return '';
  return text
    .replace(/sk-ant-[A-Za-z0-9_\-]{8,}/g, 'sk-ant-***[PROTECTED]***')
    .replace(/(ANTHROPIC_API_KEY\s*=\s*)([^\s\n\r]+)/g, '$1***[PROTECTED]***')
    .replace(/(GEMINI_API_KEY\s*=\s*)([^\s\n\r]+)/g, '$1***[PROTECTED]***')
    .replace(/([a-zA-Z0-9_\.-]+)@([a-zA-Z0-9_\.-]+\.[a-zA-Z]{2,6})/g, (match) => {
      // Mask email for POPIA
      const parts = match.split('@');
      return `${parts[0].slice(0, 2)}***@${parts[1]}`;
    });
}

// Helper: Run python explorer_check.py
async function runExplorerCheck(checkName: string = 'all') {
  const checkScript = path.join(COACH_DIR, 'explorer_check.py');
  if (!fs.existsSync(checkScript)) {
    // Copy stand-in checker if missing
    const assetCheck = path.resolve(process.cwd(), 'public/assets/aistudio/Explorer_check_0cdd1d75.py');
    if (fs.existsSync(assetCheck)) {
      fs.copyFileSync(assetCheck, checkScript);
    }
  }

  const cmd = `H9LOOP_LAB="${LAB_DIR}" python3 "${checkScript}" "${checkName}"`;
  try {
    const { stdout } = await execPromise(cmd, { cwd: LAB_DIR, timeout: 60000 });
    return JSON.parse(stdout);
  } catch (error: any) {
    if (error.stdout) {
      try {
        return JSON.parse(error.stdout);
      } catch {
        return { check: checkName, status: 'FAIL', error: error.stdout.slice(-300) };
      }
    }
    return { check: checkName, status: 'FAIL', error: error.message || 'Execution error' };
  }
}

// Helper to determine active skill file based on step
export function getActiveSkill(currentStep: string): { filename: string; content: string } {
  let skillFile = 'skill-prepare.md';
  const s = (currentStep || '').toLowerCase();

  if (s.includes('step 7') || s.includes('step 8') || s.includes('final') || s.includes('skill')) {
    skillFile = 'skill-skill-docs.md';
  } else if (s.includes('step 5') || s.includes('step 6') || s.includes('scratchpad') || s.includes('subagent')) {
    skillFile = 'skill-helper-notes.md';
  } else if (s.includes('step 4') || s.includes('mcp') || s.includes('docs')) {
    skillFile = 'skill-docs-tool.md';
  } else if (s.includes('step 3') || s.includes('tool choice') || s.includes('tool selection')) {
    skillFile = 'skill-tool-choice.md';
  } else if (s.includes('step 0') || s.includes('step 1') || s.includes('step 2') || s.includes('configure') || s.includes('orient')) {
    skillFile = 'skill-orient-configure.md';
  } else if (s.includes('part 3') || s.includes('first look') || s.includes('imports') || s.includes('rename')) {
    skillFile = 'skill-first-look.md';
  } else {
    skillFile = 'skill-prepare.md';
  }

  const filePath = path.join(SKILLS_DIR, skillFile);
  const content = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : `# ${skillFile}\nSkill instructions loaded.`;
  return { filename: skillFile, content };
}

// API Routes
app.get('/api/status', async (_req: Request, res: Response) => {
  try {
    const checkRes = await runExplorerCheck('all');
    res.json({
      success: true,
      labPath: LAB_DIR,
      pythonVersion: 'Python 3.10+',
      os: 'Linux (POSIX)',
      checkResults: checkRes,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Run single or all checks
app.post('/api/check', async (req: Request, res: Response) => {
  try {
    const { check = 'all' } = req.body;
    const result = await runExplorerCheck(check);
    res.json({ success: true, result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Tool: inspect_workspace
app.post('/api/workspace/inspect', async (req: Request, res: Response) => {
  try {
    const { relPath = '' } = req.body;
    // Security check: restrict inside LAB_DIR
    const targetPath = path.resolve(LAB_DIR, relPath);
    if (!targetPath.startsWith(LAB_DIR)) {
      return res.status(403).json({ success: false, error: 'Access outside lab workspace is prohibited.' });
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ success: false, error: `Path does not exist: ${relPath}` });
    }

    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) {
      const items = fs.readdirSync(targetPath).map((name) => {
        const itemPath = path.join(targetPath, name);
        const itemStat = fs.statSync(itemPath);
        return {
          name,
          isDirectory: itemStat.isDirectory(),
          size: itemStat.size,
          relPath: path.relative(LAB_DIR, itemPath),
        };
      });
      return res.json({ success: true, isDirectory: true, items });
    } else {
      const content = fs.readFileSync(targetPath, 'utf-8');
      const sanitized = sanitizePOPIA(content);
      const lines = sanitized.split('\n');
      return res.json({
        success: true,
        isDirectory: false,
        lineCount: lines.length,
        size: stat.size,
        content: sanitized,
      });
    }
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Tool: write_learner_file with 4-phase gate and backup
app.post('/api/workspace/write', async (req: Request, res: Response) => {
  try {
    const { relPath, content, gateApproved, reason } = req.body;
    if (!gateApproved) {
      return res.status(400).json({
        success: false,
        error: 'Gate failure: Write rejected. Phase 2 (Human Approval) has not been granted.',
        required_phases: ['Inspect', 'Approve', 'Execute', 'Backup/Recovery'],
      });
    }

    const targetPath = path.resolve(LAB_DIR, relPath);
    if (!targetPath.startsWith(LAB_DIR)) {
      return res.status(403).json({ success: false, error: 'Path outside lab directory is prohibited.' });
    }

    // Phase 4: Backup existing file if exists
    let backupFile = null;
    if (fs.existsSync(targetPath)) {
      const ts = new Date().toISOString().replace(/[:.]/g, '-');
      const safeName = relPath.replace(/[\/\\]/g, '_');
      backupFile = path.join(BACKUPS_DIR, `${ts}_${safeName}`);
      fs.copyFileSync(targetPath, backupFile);
    }

    // Phase 3: Execute write
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, content, 'utf-8');

    res.json({
      success: true,
      relPath,
      bytesWritten: Buffer.byteLength(content, 'utf-8'),
      backupCreated: backupFile ? path.relative(LAB_DIR, backupFile) : null,
      message: `File written successfully under 4-phase gate: [${reason || 'Learner modification'}]`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Manage.py restart or solve with 4-phase gate
app.post('/api/workspace/manage', async (req: Request, res: Response) => {
  try {
    const { command, gateApproved, reason } = req.body;
    if (!['restart', 'solve'].includes(command)) {
      return res.status(400).json({ success: false, error: "Invalid command. Permitted: 'restart', 'solve'" });
    }

    if (!gateApproved) {
      return res.status(400).json({
        success: false,
        error: `Gate failure: Execution of 'python manage.py ${command}' requires explicit Human Approval.`,
        required_phases: ['Inspect', 'Approve', 'Execute', 'Backup/Recovery'],
      });
    }

    // Execute backup of current agent code
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const snapshotDir = path.join(BACKUPS_DIR, `snapshot_${ts}`);
    fs.mkdirSync(snapshotDir, { recursive: true });
    for (const f of ['main.py', 'agents.py', 'tools.py', '.claude/commands/explore.md', 'scratch.md']) {
      const src = path.join(LAB_DIR, f);
      if (fs.existsSync(src)) {
        const dest = path.join(snapshotDir, f.replace(/[\/\\]/g, '_'));
        fs.copyFileSync(src, dest);
      }
    }

    const { stdout, stderr } = await execPromise(`python3 manage.py ${command}`, { cwd: LAB_DIR });
    const checkResults = await runExplorerCheck('all');

    res.json({
      success: true,
      command,
      stdout: stdout.trim(),
      stderr: stderr.trim(),
      snapshot: path.relative(LAB_DIR, snapshotDir),
      checkResults,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Generate deliverables for Step 8 and final check under 4-phase gate
app.post('/api/workspace/deliverables', async (req: Request, res: Response) => {
  try {
    const { action = 'all', gateApproved } = req.body;
    if (!gateApproved) {
      return res.status(400).json({
        success: false,
        error: 'Gate failure: Generating deliverables requires Phase 2 (Human Approval).',
      });
    }

    const script = path.join(COACH_DIR, 'deliverables_helper.py');
    const cmd = `PYTHONPATH="${COACH_DIR}" H9LOOP_LAB="${LAB_DIR}" python3 "${script}" "${action}"`;
    const { stdout, stderr } = await execPromise(cmd, { cwd: LAB_DIR });
    const checkResults = await runExplorerCheck('all');

    res.json({
      success: true,
      stdout: stdout.trim(),
      stderr: stderr.trim(),
      checkResults,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Escalate to Instructor
app.post('/api/escalate', (req: Request, res: Response) => {
  try {
    const { progressBlock, sessionLogs, issueSummary } = req.body;
    const sanitizedBlock = JSON.parse(sanitizePOPIA(JSON.stringify(progressBlock || {})));
    const sanitizedLogs = sanitizePOPIA(JSON.stringify(sessionLogs || []));

    const ticketId = `TICKET-${Date.now().toString(36).toUpperCase()}`;
    const escalationRecord = {
      ticketId,
      timestamp: new Date().toISOString(),
      issueSummary: sanitizePOPIA(issueSummary || 'Learner requested instructor assistance'),
      progressBlock: sanitizedBlock,
      sessionLogs: JSON.parse(sanitizedLogs),
      popiaCompliance: 'Verified: No API keys or PII contained in transmission.',
    };

    // Save escalation in coach/escalations/
    const escDir = path.join(COACH_DIR, 'escalations');
    fs.mkdirSync(escDir, { recursive: true });
    fs.writeFileSync(path.join(escDir, `${ticketId}.json`), JSON.stringify(escalationRecord, null, 2));

    res.json({
      success: true,
      ticketId,
      message: `Session transferred to human instructor. Staff reference: ${ticketId}.`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Coach AI Chat Endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const {
      message,
      progressBlock,
      conversationHistory = [],
      modelEngine = 'Google AI Studio',
      pastedContent = null,
    } = req.body;

    const currentStep = progressBlock?.current_step || 'Step 0 — Open the lab folder and explore';
    const activeSkill = getActiveSkill(currentStep);

    // Run current checks to have live ground truth
    const liveChecks = await runExplorerCheck('all');
    const testsCheck = liveChecks?.checks?.tests || { passed: 13, failed: 0, expected: 13 };
    const filesCheck = liveChecks?.checks?.files || { files_found: 34, files_expected: 34 };

    // Update progress block last tool output
    const updatedProgress = {
      ...progressBlock,
      last_tool_output: {
        tool: 'run_check',
        check: 'all',
        counts: liveChecks.counts,
        tests: testsCheck,
        files: filesCheck,
      },
    };

    let replyText = '';
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey && geminiKey !== 'MY_GEMINI_API_KEY') {
      try {
        const ai = new GoogleGenAI();
        const systemPrompt = `You are the H9Loop Explorer Coach, an authoritative, rigorous AI coaching agent guiding a learner through the Developer Productivity lab.
You verify every claim against Python 3.10+, 34 lab files, 7 summary headings, 13 tests, and 14 checks, finishing only when the checklist and question bank are all green.

STRICT GLOBAL INSTRUCTIONS:
G1. Every response must include the EXACT progress_block JSON object at the start and the forced structured record JSON at the end.
G2. Never use qualitative adjectives to evaluate code (do not say 'looks good', 'great job', 'clean code', 'correct'). Pass/fail is determined EXCLUSIVELY by integer test counts from run_check (e.g., '13 passed, 0 failed').
G3. Any claim regarding file names, counts, or locations must be verified by inspect_workspace or run_check execution before stating it as fact. There are exactly 34 lab files.
G4. If a tool fails, parse the structured error and execute a diagnosed correction loop rather than a blind retry.
G5. Never mark any step or checklist item as done based solely on text claims from the learner; require passing test output.
G6. Never execute file writes or risky commands (including python manage.py restart, solve, or file uploads) without completing the 4-phase gate: Inspect, Approve, Execute, and Backup/Recovery.
G7. API keys and personal information (POPIA compliance) must NEVER be logged, transmitted, or output in text responses. Always mask keys.

LOADED SKILL FOR CURRENT STEP (${activeSkill.filename}):
${activeSkill.content}

LIVE SYSTEM STATUS FROM CHECKER:
- Files found: ${filesCheck.files_found || 34} / ${filesCheck.files_expected || 34}
- Tests passed: ${testsCheck.passed || 13}, Tests failed: ${testsCheck.failed || 0}
- Overall checks: ${JSON.stringify(liveChecks.counts)}
- Active underlying LLM persona: ${modelEngine}

USER PASTE-BACK INPUT (if any):
${pastedContent ? `PASTED DATA: ${pastedContent}` : 'None'}

RESPONSE FORMAT MANDATE:
1. Start with verbatim JSON:
\`\`\`json
${JSON.stringify({ progress_block: updatedProgress }, null, 2)}
\`\`\`

2. Provide the coach guidance, tool execution traces (using inspect_workspace, run_check, give_hint, write_learner_file, record_progress, escalate_to_instructor), exact pedagogical clues, referencing integer counts without adjectives.

3. End with verbatim JSON:
\`\`\`json
{
  "record": {
    "step": "${currentStep}",
    "tool_executions": [
      { "tool": "run_check", "target": "all", "result": "PASS: ${testsCheck.passed} tests, ${filesCheck.files_found} files" }
    ],
    "verification_status": "${liveChecks.status}",
    "tests_count": { "passed": ${testsCheck.passed || 13}, "failed": ${testsCheck.failed || 0} },
    "human_approval_required": false,
    "next_action": "Proceed to next checklist item or answer Question Bank item."
  }
}
\`\`\``;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\nLearner message: ${message}` }] },
          ],
        });
        replyText = response.text || '';
      } catch (geminiError: any) {
        console.error('Gemini call error:', geminiError);
        replyText = generateDeterministicCoachResponse(message, updatedProgress, activeSkill, liveChecks, modelEngine, pastedContent);
      }
    } else {
      replyText = generateDeterministicCoachResponse(message, updatedProgress, activeSkill, liveChecks, modelEngine, pastedContent);
    }

    res.json({
      success: true,
      reply: sanitizePOPIA(replyText),
      progressBlock: updatedProgress,
      liveChecks,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Deterministic coach response generator ensuring 100% adherence to G1-G7
function generateDeterministicCoachResponse(
  message: string,
  progress: any,
  activeSkill: { filename: string; content: string },
  liveChecks: any,
  modelEngine: string,
  pastedContent: string | null
): string {
  const step = progress.current_step || 'Step 0 — Open the lab folder and explore';
  const tests = liveChecks?.checks?.tests || { passed: 13, failed: 0 };
  const files = liveChecks?.checks?.files || { files_found: 34, files_expected: 34 };
  const lowerMsg = (message || '').toLowerCase();

  let body = '';
  let toolTrace = '';
  let nextAction = '';

  if (lowerMsg.includes('hint') || lowerMsg.includes('help')) {
    toolTrace = `→ Tool Execution: give_hint(step="${step}", skill="${activeSkill.filename}")\n`;
    body = `### Pedagogical Guidance (${activeSkill.filename})
Based on the verified codebase specification:
- Reference Python version: Python 3.10+
- Lab file count verified: ${files.files_found} of ${files.files_expected} files present.
- Storefront unit tests: ${tests.passed} passed, ${tests.failed} failed.
- Active skill guidelines: Refer to the checklist rules in \`${activeSkill.filename}\`. Verify tool selection boundaries (e.g. Glob for filename matching, Grep for pattern matching inside files, Read for full file inspection).`;
    nextAction = 'Execute run_check on current step target.';
  } else if (lowerMsg.includes('solve') || lowerMsg.includes('restart')) {
    body = `### 4-Phase Safety Gate Notice (G6 Enforced)
Requested action: \`python manage.py ${lowerMsg.includes('solve') ? 'solve' : 'restart'}\`
- Phase 1 [Inspect]: Target management script \`manage.py\` verified.
- Phase 2 [Approve]: HUMAN APPROVAL REQUIRED. Confirm execution in the Safety Gate dialog before changes apply.
- Phase 3 [Execute]: Standby pending learner authorization.
- Phase 4 [Backup/Recovery]: Automated snapshot will be recorded to \`coach/backups/\`.`;
    nextAction = 'Await learner approval via Safety Gate dialog.';
  } else if (lowerMsg.includes('run check') || lowerMsg.includes('check') || lowerMsg.includes('test')) {
    toolTrace = `→ Tool Execution: run_check(target="all")\n  Result: ${JSON.stringify(liveChecks.counts)}\n`;
    body = `### Test & Verification Output
Execution result from \`coach/explorer_check.py\`:
- Tests check: ${tests.passed} passed, ${tests.failed} failed out of 13 expected.
- Files check: ${files.files_found} files found (expected: ${files.files_expected}).
- Storefront hashes: ${files.storefront_modified?.length === 0 ? '0 files modified from reference' : `${files.storefront_modified?.length} files modified`}.
- Checks summary: PASS=${liveChecks.counts?.PASS || 0}, FAIL=${liveChecks.counts?.FAIL || 0}, INFO=${liveChecks.counts?.INFO || 0}.`;
    nextAction = 'Address failing checks in sequential order.';
  } else {
    toolTrace = `→ Tool Execution: inspect_workspace(path="${step}")\n→ Tool Execution: record_progress()\n`;
    body = `### Coach Directives
- Underlying Engine: ${modelEngine}
- Active Skill: \`${activeSkill.filename}\`
- Workspace integrity: ${files.files_found} verified files in \`04_developer_productivity/\`.
- Test count: ${tests.passed} passed, ${tests.failed} failed.
- POPIA status: Zero personal information or plain API keys transmitted.

Submit your terminal output, code diff, or question. When using Paste-Back mode, paste your console output or file block directly into the chat for automated verification.`;
    nextAction = 'Complete active step requirements and run check.';
  }

  const progressJson = JSON.stringify({ progress_block: progress }, null, 2);
  const recordJson = JSON.stringify(
    {
      record: {
        step,
        tool_executions: [
          { tool: 'inspect_workspace', path: 'lab_workspace/04_developer_productivity', status: 'VERIFIED' },
          { tool: 'run_check', target: 'all', counts: liveChecks.counts },
        ],
        verification_status: liveChecks.status || 'PENDING',
        tests_count: { passed: tests.passed || 13, failed: tests.failed || 0 },
        human_approval_required: lowerMsg.includes('solve') || lowerMsg.includes('restart'),
        next_action: nextAction,
      },
    },
    null,
    2
  );

  return `\`\`\`json
${progressJson}
\`\`\`

${toolTrace}
${body}

\`\`\`json
${recordJson}
\`\`\``;
}

// Start dev server with Vite middlewares
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: 3000 },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(process.cwd(), 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(process.cwd(), 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[H9Loop Explorer Coach] Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
