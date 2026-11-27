import React, { useState } from 'react';
import { ProgressBlock, AllChecksResult } from '../types/coach';
import { CHECKLIST_STEPS, QUESTION_BANK_ITEMS } from '../utils/coachConstants';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Award,
  Terminal,
  ExternalLink,
} from 'lucide-react';

interface ChecklistAndQuestionsProps {
  progressBlock: ProgressBlock;
  checksResult: AllChecksResult | null;
  onSelectStep: (stepName: string) => void;
  onRunCheck: (checkKey: string) => void;
  onVerifyQuestion: (questionId: string, answer: string) => void;
  onOpenSkill: (skillFile: string) => void;
}

export const ChecklistAndQuestions: React.FC<ChecklistAndQuestionsProps> = ({
  progressBlock,
  checksResult,
  onSelectStep,
  onRunCheck,
  onVerifyQuestion,
  onOpenSkill,
}) => {
  const [activeTab, setActiveTab] = useState<'checklist' | 'questions'>('checklist');
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({
    q1_find_tests_glob: 'Glob (**/test_*.py)',
    q2_find_callers_grep: 'Grep (validate_email)',
    q3_trace_reexport: 'models.py definition -> utils.py re-export -> app.py / api/routes.py callers',
    q4_edit_fallback: 'Read + Write fallback because BEARER_TOKEN_PATTERN anchor text is not unique',
    q5_tech_debt_docs: 'lookup_docs (MCP server) searches architecture decisions and tech debt in docs',
    q6_architecture_overview: 'Explore subagent with tools=["Read", "Grep", "Glob"] to isolate multi-file AST traversal',
  });

  // Calculate Green statuses
  const checklistGreenCount = CHECKLIST_STEPS.filter((step) => {
    const checkData = checksResult?.checks?.[step.checkKey];
    return checkData?.status === 'PASS';
  }).length;

  const questionsGreenCount = QUESTION_BANK_ITEMS.filter((q) => {
    return progressBlock.question_results[q.id] === 'PASS';
  }).length;

  const allGreen = checklistGreenCount === CHECKLIST_STEPS.length && questionsGreenCount === QUESTION_BANK_ITEMS.length;

  return (
    <div className="space-y-6">
      {/* Finish-Line Banner & Green Meter */}
      <div className={`p-6 rounded-2xl border transition-all ${
        allGreen
          ? 'bg-gradient-to-r from-emerald-950/80 to-slate-900 border-emerald-500/50 shadow-emerald-500/10 shadow-xl'
          : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <Award className={`w-6 h-6 ${allGreen ? 'text-emerald-400 animate-bounce' : 'text-indigo-400'}`} />
              <h2 className="text-xl font-bold text-white">Lab Completion Sign-Off Criteria</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Strict Policy: Finish only when the checklist (10/10) and question bank (6/6) are all verified green by integer test counts.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            {/* Checklist progress */}
            <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 font-mono text-center">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Checklist</div>
              <div className="text-sm font-bold text-slate-200">
                <span className={checklistGreenCount === CHECKLIST_STEPS.length ? 'text-emerald-400' : 'text-amber-400'}>
                  {checklistGreenCount}
                </span>
                <span className="text-slate-500">/{CHECKLIST_STEPS.length}</span>
              </div>
            </div>

            {/* Questions progress */}
            <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 font-mono text-center">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Question Bank</div>
              <div className="text-sm font-bold text-slate-200">
                <span className={questionsGreenCount === QUESTION_BANK_ITEMS.length ? 'text-emerald-400' : 'text-amber-400'}>
                  {questionsGreenCount}
                </span>
                <span className="text-slate-500">/{QUESTION_BANK_ITEMS.length}</span>
              </div>
            </div>

            {/* Finish Status */}
            <div className={`px-4 py-3 rounded-xl border font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 ${
              allGreen
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}>
              <ShieldCheck className="w-4 h-4" />
              <span>{allGreen ? 'All Green: Complete' : 'In Progress'}</span>
            </div>
          </div>
        </div>

        {/* Combined Progress Bar */}
        <div className="mt-4 w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
            style={{
              width: `${((checklistGreenCount + questionsGreenCount) / (CHECKLIST_STEPS.length + QUESTION_BANK_ITEMS.length)) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 text-sm">
        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-5 py-3 font-medium transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'checklist'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>Step-by-Step Checklist</span>
          <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-800 text-slate-300">
            {checklistGreenCount}/{CHECKLIST_STEPS.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('questions')}
          className={`px-5 py-3 font-medium transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'questions'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>Explorer Question Bank</span>
          <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-800 text-slate-300">
            {questionsGreenCount}/{QUESTION_BANK_ITEMS.length}
          </span>
        </button>
      </div>

      {/* Checklist View */}
      {activeTab === 'checklist' && (
        <div className="space-y-3">
          {CHECKLIST_STEPS.map((step, idx) => {
            const checkData = checksResult?.checks?.[step.checkKey];
            const isGreen = checkData?.status === 'PASS';
            const isCurrent = progressBlock.current_step.includes(step.name.split('—')[0].trim());

            return (
              <div
                key={step.id}
                className={`p-4 rounded-xl border transition-all ${
                  isGreen
                    ? 'bg-slate-900/70 border-emerald-500/30'
                    : isCurrent
                    ? 'bg-indigo-950/20 border-indigo-500/50'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-3">
                    <button
                      onClick={() => onSelectStep(step.name)}
                      className="mt-0.5"
                      title="Set as active coaching step"
                    >
                      {isGreen ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      ) : isCurrent ? (
                        <div className="w-5 h-5 rounded-full border-2 border-indigo-400 flex items-center justify-center flex-shrink-0">
                          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                        </div>
                      ) : (
                        <Circle className="w-5 h-5 text-slate-600 flex-shrink-0" />
                      )}
                    </button>

                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm text-slate-100">{step.name}</span>
                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            CURRENT STEP
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          isGreen ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                        }`}>
                          CHECK: {step.checkKey}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0 text-xs">
                    <button
                      onClick={() => onOpenSkill(step.skill)}
                      className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 transition-colors"
                      title={`View ${step.skill}`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{step.skill.replace('.md', '')}</span>
                    </button>

                    <button
                      onClick={() => onRunCheck(step.checkKey)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors font-mono"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Question Bank View */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-400 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            Each question tests a key architectural concept from the lab. Pass is determined by submitting or confirming the verified tool boundary.
          </div>

          {QUESTION_BANK_ITEMS.map((q, idx) => {
            const isGreen = progressBlock.question_results[q.id] === 'PASS';
            const currentAnswer = questionAnswers[q.id] || '';

            return (
              <div
                key={q.id}
                className={`p-4 rounded-xl border transition-all ${
                  isGreen ? 'bg-slate-900/80 border-emerald-500/30' : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-slate-100">{q.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      {q.expectedTool}
                    </span>
                  </div>
                  <div>
                    {isGreen ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-medium flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>GREEN (PASS)</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 text-xs font-mono">
                        PENDING
                      </span>
                    )}
                  </div>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-xs text-indigo-300 mb-2">
                  "{q.query}"
                </div>

                <p className="text-xs text-slate-400 mb-2 leading-relaxed">
                  <span className="font-semibold text-slate-300">Exam Concept: </span>
                  {q.why}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
                  <div className="text-[11px] text-slate-500 font-mono">
                    {q.examTask}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onVerifyQuestion(q.id, currentAnswer)}
                      className={`px-3 py-1 rounded font-medium transition-colors ${
                        isGreen
                          ? 'bg-slate-800 text-emerald-400 hover:bg-slate-700'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {isGreen ? 'Re-Verify Question' : 'Verify & Mark Green'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
