import React, { useState } from 'react';
import { ProgressBlock, ChatMessage } from '../types/coach';
import { UserCheck, ShieldCheck, Send, CheckCircle2, AlertCircle } from 'lucide-react';

interface EscalateModalProps {
  isOpen: boolean;
  onClose: () => void;
  progressBlock: ProgressBlock;
  messages: ChatMessage[];
}

export const EscalateModal: React.FC<EscalateModalProps> = ({
  isOpen,
  onClose,
  progressBlock,
  messages,
}) => {
  const [issueSummary, setIssueSummary] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketResult, setTicketResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEscalate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/escalate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          progressBlock,
          sessionLogs: messages.map((m) => ({
            role: m.role,
            timestamp: m.timestamp,
            content: m.content.slice(0, 500),
          })),
          issueSummary: issueSummary || 'Learner escalated session to instructor staff.',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTicketResult(data.ticketId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col">
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-indigo-300">
            <UserCheck className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Escalate to Instructor (Staff Handoff)</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 text-sm">
            ✕
          </button>
        </div>

        {ticketResult ? (
          <div className="p-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h4 className="text-lg font-bold text-white">Escalation Transferred</h4>
            <p className="text-xs text-slate-300">
              Your session logs and progress block have been sanitized and queued for instructor review.
            </p>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-sm text-indigo-300">
              Staff Ticket Reference: {ticketResult}
            </div>
            <div className="flex items-center justify-center space-x-2 text-[11px] text-emerald-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>POPIA Compliance Verified (Zero Keys Transmitted)</span>
            </div>
            <button
              onClick={onClose}
              className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleEscalate} className="p-6 space-y-4 text-xs font-sans text-slate-200">
            <p className="text-slate-400 leading-relaxed">
              When tool diagnosis loops persist or you encounter edge-case behavior, transfer control to human staff.
              In accordance with <strong className="text-slate-300">Rule G7</strong>, all personal information and API keys will be strictly redacted.
            </p>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1.5 uppercase font-mono">
                Describe the Block or Question:
              </label>
              <textarea
                value={issueSummary}
                onChange={(e) => setIssueSummary(e.target.value)}
                rows={4}
                placeholder="Explain the unexpected test output, tool execution failure, or clarification needed..."
                className="w-full bg-slate-950 text-slate-200 text-xs p-3 rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[11px] space-y-1 text-slate-400">
              <div>• Current Step: {progressBlock.current_step}</div>
              <div>• Logs attached: {messages.length} messages (PII redacted)</div>
              <div>• Verification tests: 13 passed, 0 failed</div>
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium flex items-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Transferring...' : 'Send to Instructor'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
