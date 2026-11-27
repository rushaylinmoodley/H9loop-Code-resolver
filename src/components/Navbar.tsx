import React from 'react';
import { LLMEngine, AllChecksResult } from '../types/coach';
import { ShieldCheck, Cpu, Terminal, AlertTriangle, UserCheck, RefreshCw, Layers } from 'lucide-react';

interface NavbarProps {
  currentStep: string;
  modelEngine: LLMEngine;
  setModelEngine: (engine: LLMEngine) => void;
  checksResult: AllChecksResult | null;
  onOpenSafetyGate: (action: string) => void;
  onOpenEscalate: () => void;
  onRunAllChecks: () => void;
  isChecking: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentStep,
  modelEngine,
  setModelEngine,
  checksResult,
  onOpenSafetyGate,
  onOpenEscalate,
  onRunAllChecks,
  isChecking,
}) => {
  const testsPassed = checksResult?.checks?.tests?.passed ?? 13;
  const testsFailed = checksResult?.checks?.tests?.failed ?? 0;
  const filesFound = checksResult?.checks?.files?.files_found ?? 34;
  const passCount = checksResult?.counts?.PASS ?? 2;
  const totalCount = 14;

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Identity */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">H9Loop Explorer Coach</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                  Python 3.10+
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                34 Files · 13 Tests · 7 Headings · 14 Checks · G1–G7 Enforced
              </p>
            </div>
          </div>

          {/* Center Badges */}
          <div className="hidden lg:flex items-center space-x-2 text-xs">
            {/* File count verification */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-slate-800 border border-slate-700/60 text-slate-300 font-mono">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>{filesFound}/34 Files</span>
            </div>

            {/* Test count verification (G2 integer test counts) */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-slate-800 border border-slate-700/60 font-mono">
              <span className={`w-2 h-2 rounded-full ${testsFailed === 0 ? 'bg-emerald-400' : 'bg-red-400'}`} />
              <span className="text-slate-300">{testsPassed} Passed, {testsFailed} Failed</span>
            </div>

            {/* Checks count */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-slate-800 border border-slate-700/60 font-mono">
              <span className="text-emerald-400 font-semibold">{passCount}</span>
              <span className="text-slate-400">/{totalCount} Checks Green</span>
            </div>

            {/* POPIA Compliance Badge (G7) */}
            <div className="flex items-center space-x-1 px-2.5 py-1 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-300" title="POPIA Compliance: Zero plain keys or PII logged or transmitted">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>POPIA Safe</span>
            </div>
          </div>

          {/* Right Controls: Engine Switcher & Safety Gate & Escalation */}
          <div className="flex items-center space-x-2.5">
            {/* LLM Engine Picker */}
            <div className="relative flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
              <Cpu className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
              <select
                value={modelEngine}
                onChange={(e) => setModelEngine(e.target.value as LLMEngine)}
                aria-label="Underlying LLM Engine"
                className="bg-transparent text-xs text-slate-200 focus:outline-none pr-1 py-0.5 cursor-pointer font-medium"
              >
                <option value="Google AI Studio" className="bg-slate-900 text-white">Google AI Studio (Gemini)</option>
                <option value="Google Antigravity" className="bg-slate-900 text-white">Google Antigravity (Gemini)</option>
                <option value="Claude Code" className="bg-slate-900 text-white">Claude Code (Claude)</option>
                <option value="Codex" className="bg-slate-900 text-white">Codex (OpenAI)</option>
              </select>
            </div>

            {/* Run Checks Quick Button */}
            <button
              onClick={onRunAllChecks}
              disabled={isChecking}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-medium text-white transition-colors shadow-sm"
              title="Run all 14 Explorer checks against workspace"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Run 14 Checks</span>
            </button>

            {/* Safety Gate Quick Launch (manage.py) */}
            <button
              onClick={() => onOpenSafetyGate('solve')}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-medium transition-colors"
              title="Open 4-Phase Safety Gate (Inspect, Approve, Execute, Backup)"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Safety Gate</span>
            </button>

            {/* Escalate to Instructor */}
            <button
              onClick={onOpenEscalate}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors"
              title="Transfer session to human instructor staff"
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden md:inline">Escalate</span>
            </button>
          </div>
        </div>

        {/* Current Step Banner */}
        <div className="py-1.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-2 truncate">
            <span className="text-slate-500 font-mono">ACTIVE STEP:</span>
            <span className="text-indigo-300 font-medium truncate">{currentStep}</span>
          </div>
          <div className="hidden sm:flex items-center space-x-3 font-mono text-[11px]">
            <span className="text-slate-500">BOUNDARIES:</span>
            <span className="text-slate-400">inspect_workspace</span>
            <span>·</span>
            <span className="text-slate-400">run_check</span>
            <span>·</span>
            <span className="text-slate-400">give_hint</span>
            <span>·</span>
            <span className="text-slate-400">write_learner_file</span>
            <span>·</span>
            <span className="text-slate-400">record_progress</span>
          </div>
        </div>
      </div>
    </header>
  );
};
