import React, { useState } from 'react';
import { ProgressBlock } from '../types/coach';
import { Database, Clipboard, Check, ShieldCheck, Terminal, Layers } from 'lucide-react';

interface MemoryViewerProps {
  progressBlock: ProgressBlock;
}

export const MemoryViewer: React.FC<MemoryViewerProps> = ({ progressBlock }) => {
  const [copied, setCopied] = useState(false);

  const copyJson = () => {
    navigator.clipboard.writeText(JSON.stringify({ progress_block: progressBlock }, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toolBoundaries = [
    {
      tool: 'inspect_workspace',
      permitted: 'Reads files, folders, and workspace directories only.',
      prohibited: 'Never modifies files, writes data, or executes tests.',
      color: 'blue',
    },
    {
      tool: 'run_check',
      permitted: 'Executes test suites and script validators (explorer_check.py) only.',
      prohibited: 'Never edits source files, writes code, or answers queries directly.',
      color: 'emerald',
    },
    {
      tool: 'give_hint',
      permitted: 'Provides pedagogical clues, exam task references, and pointers only.',
      prohibited: 'Never writes direct code solutions or modifies workspace files.',
      color: 'amber',
    },
    {
      tool: 'write_learner_file',
      permitted: 'Modifies or creates source code under strict 4-Phase Safety Gate.',
      prohibited: 'Never runs command-line tests or executes tool pipelines.',
      color: 'purple',
    },
    {
      tool: 'record_progress',
      permitted: 'Updates the structured progress_block memory state only.',
      prohibited: 'Never executes tests, reads external files, or generates conversational hints.',
      color: 'indigo',
    },
    {
      tool: 'escalate_to_instructor',
      permitted: 'Transfers control and sanitized session logs to human staff.',
      prohibited: 'Never executes local sandbox tools or modifies repository files.',
      color: 'rose',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Database className="w-5 h-5 text-indigo-400" />
          <div>
            <h2 className="font-bold text-slate-100 text-sm">Persistent Memory & Tool Boundary Matrix</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Strict Rule: Exact progress_block must be re-attached verbatim every turn without compression or summarization.
            </p>
          </div>
        </div>

        <button
          onClick={copyJson}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Clipboard className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy progress_block JSON'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Raw Verbatim progress_block JSON */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
            <span className="font-semibold text-slate-200">Verbatim progress_block State</span>
            <span className="text-[11px] text-emerald-400">Memory Integrity: 100% Uncompressed</span>
          </div>
          <pre className="flex-1 bg-slate-950 p-4 rounded-lg text-emerald-400 overflow-x-auto max-h-[460px] whitespace-pre-wrap leading-relaxed border border-slate-800">
            {JSON.stringify({ progress_block: progressBlock }, null, 2)}
          </pre>
        </div>

        {/* Right: Operational Tool Boundaries Matrix */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className="font-semibold text-sm text-slate-200">Strict Operational Tool Boundaries</span>
            <span className="text-xs text-indigo-400 font-mono">6 Specialized Tools</span>
          </div>

          <div className="space-y-3">
            {toolBoundaries.map((t) => (
              <div key={t.tool} className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-300">{t.tool}()</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 uppercase">
                    Boundary Locked
                  </span>
                </div>
                <div className="text-slate-300 font-sans text-[11px]">{t.permitted}</div>
                <div className="text-red-400/90 font-sans text-[11px] italic">Boundary: {t.prohibited}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
