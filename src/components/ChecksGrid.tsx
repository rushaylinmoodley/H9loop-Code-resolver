import React, { useState } from 'react';
import { AllChecksResult, CheckItemResult } from '../types/coach';
import { CHECKS_METADATA } from '../utils/coachConstants';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  RefreshCw,
  Terminal,
  Eye,
  FileCode,
  Shield,
  Layers,
  FileCheck,
} from 'lucide-react';

interface ChecksGridProps {
  checksResult: AllChecksResult | null;
  onRunCheck: (checkKey: string) => void;
  onRunAllChecks: () => void;
  isChecking: boolean;
  activeCheckRunning: string | null;
}

export const ChecksGrid: React.FC<ChecksGridProps> = ({
  checksResult,
  onRunCheck,
  onRunAllChecks,
  isChecking,
  activeCheckRunning,
}) => {
  const [selectedCheckDetail, setSelectedCheckDetail] = useState<{
    key: string;
    data: CheckItemResult | null;
  } | null>(null);

  const checkKeys = Object.keys(CHECKS_METADATA);

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'PASS':
        return (
          <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>PASS</span>
          </span>
        );
      case 'FAIL':
        return (
          <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-mono font-medium">
            <XCircle className="w-3.5 h-3.5" />
            <span>FAIL</span>
          </span>
        );
      case 'INFO':
        return (
          <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-mono font-medium">
            <Info className="w-3.5 h-3.5" />
            <span>INFO</span>
          </span>
        );
      case 'WARN':
        return (
          <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>WARN</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 text-xs font-mono">
            <span>PENDING</span>
          </span>
        );
    }
  };

  const getMetricSummary = (key: string, data?: CheckItemResult) => {
    if (!data) return 'Not yet evaluated';
    switch (key) {
      case 'files':
        return `${data.files_found || 0}/${data.files_expected || 34} files found · ${
          data.storefront_modified?.length || 0
        } modified`;
      case 'tests':
        return `Passed: ${data.passed ?? 13} · Failed: ${data.failed ?? 0} · Expected: 13`;
      case 'imports':
        return `Most imported: [${data.most_imported?.join(', ') || 'none'}] · Dead code: [${
          data.imported_by_nobody?.join(', ') || 'none'
        }]`;
      case 'rename':
        return `validate_email in ${data.files?.length || 0} files (${data.mentions?.length || 0} occurrences)`;
      case 'middleware':
        return `api/middleware.py imported by ${data.files_using_middleware?.length || 0} files`;
      case 'docdrift':
        return `4 doc drift inspection points evaluated against implementation`;
      case 'env':
        return `.env exists: ${data.env_file_exists ? 'YES' : 'NO'} · Leaked keys: ${
          data.key_found_in_other_files?.length || 0
        }`;
      case 'rules':
        return data.status === 'PASS'
          ? `All required rule terms present in ${data.file || 'CLAUDE.md'}`
          : `Missing rule terms: [${data.missing_terms?.join(', ') || 'Glob, Grep, Read'}]`;
      case 'outputs':
        return `Headings: ${data.headings_found || 0}/7 · Word count: ${data.word_count || 0}/1100`;
      case 'docs_tool':
        return `SDK wired: ${data.sdk_wired ? 'YES' : 'NO'} · MCP: ${data.mcp_json_lists_docs ? 'YES' : 'NO'}`;
      case 'subagent':
        return `Read-only sandbox tools: [${data.helpers?.[0]?.tools?.join(', ') || 'none'}]`;
      case 'notes':
        return `scratch.md named ${data.files_named?.length || 0}/3 required files`;
      case 'skill':
        return `context: fork (${data.context_fork ? 'YES' : 'NO'}), allowed-tools (${
          data.allowed_tools ? 'YES' : 'NO'
        })`;
      case 'final':
        return `Documentation files covered: ${data.files_covered || 0}/34 · Middleware flagged: ${
          data.middleware_flagged ? 'YES' : 'NO'
        }`;
      default:
        return `Status: ${data.status}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Master Action Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-100">Explorer Lab 14-Check Verification Matrix</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Live evaluation powered by <code className="text-indigo-300 font-mono">coach/explorer_check.py</code>.
            Evaluations are grounded strictly in Python 3.10+, AST trees, file counts, and test numbers with zero qualitative adjectives.
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
          <div className="text-right font-mono text-xs hidden sm:block">
            <span className="text-slate-400">Status: </span>
            <span className="text-emerald-400 font-bold">{checksResult?.counts?.PASS || 0} PASS</span>
            <span className="text-slate-500"> | </span>
            <span className="text-blue-400 font-bold">{checksResult?.counts?.INFO || 0} INFO</span>
            <span className="text-slate-500"> | </span>
            <span className="text-red-400 font-bold">{checksResult?.counts?.FAIL || 0} FAIL</span>
          </div>

          <button
            onClick={onRunAllChecks}
            disabled={isChecking}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-xs shadow-md transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
            <span>Run All 14 Checks</span>
          </button>
        </div>
      </div>

      {/* Grid of 14 checks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {checkKeys.map((key) => {
          const meta = CHECKS_METADATA[key];
          const data = checksResult?.checks?.[key];
          const isCurrentRunning = isChecking && activeCheckRunning === key;

          return (
            <div
              key={key}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-xl p-4 flex flex-col justify-between transition-all shadow-sm hover:shadow-md"
            >
              <div>
                {/* Header row */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                      {meta.category}
                    </span>
                    <span className="text-xs font-mono font-semibold text-indigo-300">{key}</span>
                  </div>
                  <div>{getStatusBadge(data?.status)}</div>
                </div>

                <h3 className="font-semibold text-sm text-slate-100 mb-1">{meta.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-3">
                  {meta.description}
                </p>

                {/* Metric Summary Box */}
                <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80 font-mono text-[11px] text-slate-300 mb-3">
                  <div className="flex items-start space-x-1.5">
                    <Terminal className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <span className="leading-tight">{getMetricSummary(key, data)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <button
                  onClick={() => setSelectedCheckDetail({ key, data: data || null })}
                  className="flex items-center space-x-1 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect JSON</span>
                </button>

                <button
                  onClick={() => onRunCheck(key)}
                  disabled={isChecking}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-indigo-300 text-xs font-mono transition-colors"
                >
                  <RefreshCw className={`w-3 h-3 ${isCurrentRunning ? 'animate-spin' : ''}`} />
                  <span>run_check("{key}")</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* JSON Inspector Modal */}
      {selectedCheckDetail && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileCode className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-sm text-slate-100 font-mono">
                  python coach/explorer_check.py {selectedCheckDetail.key}
                </h3>
              </div>
              <button
                onClick={() => setSelectedCheckDetail(null)}
                className="text-slate-400 hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 font-mono text-xs">
              <div className="mb-3 text-slate-400">
                Category: <span className="text-indigo-300">{CHECKS_METADATA[selectedCheckDetail.key]?.category}</span> · Check: <span className="text-slate-200">{selectedCheckDetail.key}</span>
              </div>
              <pre className="p-4 bg-slate-950 rounded-lg text-emerald-400 border border-slate-800 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {JSON.stringify(selectedCheckDetail.data, null, 2) || '// No execution record found. Click Run Check.'}
              </pre>
            </div>

            <div className="px-5 py-3 border-t border-slate-800 flex justify-end space-x-2">
              <button
                onClick={() => onRunCheck(selectedCheckDetail.key)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors"
              >
                Re-run This Check
              </button>
              <button
                onClick={() => setSelectedCheckDetail(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
