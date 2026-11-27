import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  FileCheck,
  RotateCcw,
  AlertTriangle,
  Lock,
  ArrowRight,
  HardDrive,
} from 'lucide-react';

interface SafetyGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: 'restart' | 'solve' | 'write' | 'deliverables';
  targetPath?: string;
  proposedContent?: string;
  onConfirmExecute: (approved: boolean, reason: string) => Promise<void>;
  isExecuting: boolean;
}

export const SafetyGateModal: React.FC<SafetyGateModalProps> = ({
  isOpen,
  onClose,
  actionType,
  targetPath,
  proposedContent,
  onConfirmExecute,
  isExecuting,
}) => {
  const [humanApproved, setHumanApproved] = useState(false);
  const [approvalReason, setApprovalReason] = useState('Learner verified action against step instructions');
  const [currentPhase, setCurrentPhase] = useState<'inspect' | 'approve' | 'execute' | 'backup'>('inspect');

  if (!isOpen) return null;

  const handleProceedToApprove = () => {
    setCurrentPhase('approve');
  };

  const handleExecute = async () => {
    if (!humanApproved) return;
    setCurrentPhase('execute');
    await onConfirmExecute(true, approvalReason);
    setCurrentPhase('backup');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-amber-950/40 px-6 py-4 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-amber-300">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm font-mono tracking-tight">
              4-Phase Safety Gate Execution (Rule G6 Enforced)
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 text-sm">
            ✕
          </button>
        </div>

        {/* Phase Stepper */}
        <div className="bg-slate-950 px-6 py-3 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
          <div className={`flex items-center space-x-1 ${currentPhase === 'inspect' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
            <span>1. Inspect</span>
          </div>
          <ArrowRight className="w-3 h-3 text-slate-600" />
          <div className={`flex items-center space-x-1 ${currentPhase === 'approve' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
            <span>2. Approve</span>
          </div>
          <ArrowRight className="w-3 h-3 text-slate-600" />
          <div className={`flex items-center space-x-1 ${currentPhase === 'execute' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
            <span>3. Execute</span>
          </div>
          <ArrowRight className="w-3 h-3 text-slate-600" />
          <div className={`flex items-center space-x-1 ${currentPhase === 'backup' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
            <span>4. Backup/Recovery</span>
          </div>
        </div>

        {/* Body based on phase */}
        <div className="p-6 space-y-4 text-xs font-sans text-slate-200">
          {/* Action details */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono space-y-1.5">
            <div className="text-slate-400">Action Type: <span className="text-amber-300 font-bold uppercase">{actionType}</span></div>
            {actionType === 'restart' && (
              <div className="text-slate-300">Command: <code className="text-emerald-400">python manage.py restart</code></div>
            )}
            {actionType === 'solve' && (
              <div className="text-slate-300">Command: <code className="text-emerald-400">python manage.py solve</code></div>
            )}
            {actionType === 'deliverables' && (
              <div className="text-slate-300">Target: <code className="text-emerald-400">coach/deliverables_helper.py all</code></div>
            )}
            {actionType === 'write' && (
              <div className="text-slate-300">Target File: <code className="text-indigo-400">{targetPath}</code></div>
            )}
          </div>

          {currentPhase === 'inspect' && (
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-100 flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Phase 1 [Inspect]: Risk & Impact Assessment</span>
              </h4>
              <p className="text-slate-400 leading-relaxed">
                {actionType === 'restart' &&
                  'Restores all modified files to starter state with TODOs intact and removes scratch.md. Existing .env is preserved.'}
                {actionType === 'solve' &&
                  'Applies completed solutions from _manage/solved/. Automated snapshot of your existing workspace will be archived in coach/backups/.'}
                {actionType === 'deliverables' &&
                  'Generates Codebase_Summary.docx (7 headings), infographic.html, and Lab04_CodeBase_Documentation.docx into explorer_output/.'}
                {actionType === 'write' &&
                  `Modifies ${targetPath}. Prior state will be automatically backed up to coach/backups/ before write executes.`}
              </p>

              {proposedContent && (
                <div className="mt-2 bg-slate-950 rounded-lg p-2.5 border border-slate-800 font-mono text-[11px] max-h-36 overflow-y-auto">
                  <span className="text-slate-500">// Preview of proposed write payload:</span>
                  <pre className="text-slate-300 mt-1 whitespace-pre-wrap">{proposedContent.slice(0, 500)}...</pre>
                </div>
              )}
            </div>
          )}

          {currentPhase === 'approve' && (
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-100 flex items-center space-x-1.5">
                <Lock className="w-4 h-4 text-amber-400" />
                <span>Phase 2 [Approve]: Explicit Human Approval Mandate</span>
              </h4>
              <p className="text-slate-400 leading-relaxed">
                Autonomy rule: Risky operations and file writes cannot proceed automatically. The learner must actively confirm the authorization.
              </p>

              <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-3.5 space-y-2">
                <label className="flex items-start space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={humanApproved}
                    onChange={(e) => setHumanApproved(e.target.checked)}
                    className="mt-0.5 rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0"
                  />
                  <span className="font-medium text-slate-200">
                    I approve execution of this action and confirm safety inspection is complete.
                  </span>
                </label>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Approval Context / Reason:</label>
                  <input
                    type="text"
                    value={approvalReason}
                    onChange={(e) => setApprovalReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {(currentPhase === 'execute' || currentPhase === 'backup') && (
            <div className="space-y-3 py-2 text-center">
              {isExecuting ? (
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-indigo-300 font-mono">Executing under gate supervision...</p>
                </div>
              ) : (
                <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <h4 className="font-bold text-emerald-300 text-sm">Execution Completed</h4>
                  <p className="text-slate-400">
                    Phase 4 [Backup/Recovery] verified. Automated snapshot has been committed to <code className="text-slate-300 font-mono">coach/backups/</code>.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-xs">
          <button
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
          >
            Cancel
          </button>

          {currentPhase === 'inspect' && (
            <button
              onClick={handleProceedToApprove}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium flex items-center space-x-1.5 transition-colors"
            >
              <span>Proceed to Phase 2 (Approve)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {currentPhase === 'approve' && (
            <button
              onClick={handleExecute}
              disabled={!humanApproved || isExecuting}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-medium flex items-center space-x-1.5 transition-colors shadow-md shadow-emerald-600/20"
            >
              <HardDrive className="w-4 h-4" />
              <span>{isExecuting ? 'Executing...' : 'Authorize & Execute (Phase 3 & 4)'}</span>
            </button>
          )}

          {currentPhase === 'backup' && !isExecuting && (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
            >
              Done & Close Gate
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
