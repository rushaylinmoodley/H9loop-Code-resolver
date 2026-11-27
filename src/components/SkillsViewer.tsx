import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, FileText, Lock, ShieldCheck, ArrowRight } from 'lucide-react';

interface SkillsViewerProps {
  currentStep: string;
  selectedSkillFile?: string | null;
}

export const SkillsViewer: React.FC<SkillsViewerProps> = ({ currentStep, selectedSkillFile }) => {
  const skillsList = [
    {
      id: 'skill-prepare.md',
      title: 'Skill: Prepare (Part 1 & Baseline)',
      stepRange: 'Part 1 Baseline',
      desc: 'Python 3.10+ check, 34 lab files, SHA-256 storefront reference hashes, and 13/13 unit tests zero-regression baseline.',
    },
    {
      id: 'skill-first-look.md',
      title: 'Skill: First Look (Part 3)',
      stepRange: 'Part 3 Inspection',
      desc: 'AST import hierarchy, tracing validate_email in 5 files (13 mentions), unused middleware dead code, and docdrift audits.',
    },
    {
      id: 'skill-orient-configure.md',
      title: 'Skill: Orient & Configure (Steps 0 to 2)',
      stepRange: 'Steps 0 to 2',
      desc: 'CLAUDE.md modular hierarchy with @import conventions.md, .venv setup, and .env/POPIA secret compliance.',
    },
    {
      id: 'skill-tool-choice.md',
      title: 'Skill: Tool Choice (Step 3)',
      stepRange: 'Step 3',
      desc: 'Built-in tool selection rules: Glob for files by pattern, Grep for file contents, Read for inspection, Edit fallback to Read+Write.',
    },
    {
      id: 'skill-docs-tool.md',
      title: 'Skill: Docs Tool (Step 4)',
      stepRange: 'Step 4',
      desc: 'In-process MCP documentation server wiring (create_sdk_mcp_server, lookup_docs, system prompt guidance, enhanced description).',
    },
    {
      id: 'skill-helper-notes.md',
      title: 'Skill: Helper Notes (Steps 5 and 6)',
      stepRange: 'Steps 5 and 6',
      desc: 'Explore subagent read-only sandbox (AgentDefinition tools=["Read", "Grep", "Glob"]) and scratch.md persistence across sessions.',
    },
    {
      id: 'skill-skill-docs.md',
      title: 'Skill: Skill & Docs (Steps 7 and 8)',
      stepRange: 'Steps 7 and 8 & Final',
      desc: 'Claude Code skill frontmatter (context: fork, allowed-tools, argument-hint) and 3 deliverable documents (7 headings, 34 files).',
    },
  ];

  // Helper to determine which skill is active based on currentStep
  const determineActiveSkill = () => {
    if (selectedSkillFile) return selectedSkillFile;
    const s = currentStep.toLowerCase();
    if (s.includes('step 7') || s.includes('step 8') || s.includes('final')) return 'skill-skill-docs.md';
    if (s.includes('step 5') || s.includes('step 6')) return 'skill-helper-notes.md';
    if (s.includes('step 4')) return 'skill-docs-tool.md';
    if (s.includes('step 3')) return 'skill-tool-choice.md';
    if (s.includes('step 0') || s.includes('step 1') || s.includes('step 2')) return 'skill-orient-configure.md';
    if (s.includes('part 3')) return 'skill-first-look.md';
    return 'skill-prepare.md';
  };

  const [activeSkillId, setActiveSkillId] = useState<string>(determineActiveSkill());
  const [skillContent, setSkillContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setActiveSkillId(determineActiveSkill());
  }, [currentStep, selectedSkillFile]);

  useEffect(() => {
    const fetchSkill = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/workspace/inspect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ relPath: `coach/skills/${activeSkillId}` }),
        });
        const data = await res.json();
        if (data.success && !data.isDirectory) {
          setSkillContent(data.content);
        } else {
          setSkillContent(`# ${activeSkillId}\nUnable to load skill file: ${data.error || 'Not found'}`);
        }
      } catch (err: any) {
        setSkillContent(`# ${activeSkillId}\nError: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSkill();
  }, [activeSkillId]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[calc(100vh-12rem)]">
      {/* Top Banner */}
      <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-sm text-slate-100">Coach Dynamic Skills Library</h2>
          <span className="text-slate-500">|</span>
          <span className="text-emerald-400 text-xs font-mono">
            Mandate: "Load only the one for the current step."
          </span>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>7 Skills Ready</span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: 7 skills menu */}
        <div className="w-80 bg-slate-950/70 border-r border-slate-800 p-3 overflow-y-auto space-y-2">
          {skillsList.map((skill) => {
            const isSelected = activeSkillId === skill.id;
            return (
              <button
                key={skill.id}
                onClick={() => setActiveSkillId(skill.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  isSelected
                    ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-indigo-300">{skill.stepRange}</span>
                  {isSelected && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-500 text-white font-mono">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div className="font-bold text-xs text-slate-200 mb-1">{skill.title}</div>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{skill.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Right: Skill Content Viewer */}
        <div className="flex-1 bg-slate-950 p-6 overflow-y-auto">
          {isLoading ? (
            <div className="text-center text-slate-500 font-mono text-xs py-12">Loading skill markdown...</div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-800 font-mono text-xs text-indigo-300 flex items-center justify-between">
                <span>Loaded file: coach/skills/{activeSkillId}</span>
                <span className="text-slate-400">Step Bound: {currentStep}</span>
              </div>

              <div className="prose prose-invert max-w-none text-slate-200 text-xs sm:text-sm font-sans whitespace-pre-wrap leading-relaxed bg-slate-900 p-6 rounded-xl border border-slate-800">
                {skillContent}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
