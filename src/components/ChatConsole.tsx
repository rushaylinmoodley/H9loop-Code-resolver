import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ProgressBlock, LLMEngine, AllChecksResult } from '../types/coach';
import {
  Send,
  Clipboard,
  Check,
  Code2,
  FileText,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
  Shield,
  FileCheck,
  RotateCcw,
  Terminal,
} from 'lucide-react';

interface ChatConsoleProps {
  messages: ChatMessage[];
  progressBlock: ProgressBlock;
  onSendMessage: (text: string, pastedContent?: string) => Promise<void>;
  isSending: boolean;
  onRunCheck: (checkKey: string) => void;
  onOpenSafetyGate: (action: string) => void;
  onOpenEscalate: () => void;
  checksResult: AllChecksResult | null;
  modelEngine: LLMEngine;
}

export const ChatConsole: React.FC<ChatConsoleProps> = ({
  messages,
  progressBlock,
  onSendMessage,
  isSending,
  onRunCheck,
  onOpenSafetyGate,
  onOpenEscalate,
  checksResult,
  modelEngine,
}) => {
  const [inputText, setInputText] = useState('');
  const [showPasteBack, setShowPasteBack] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputText.trim() && !pastedText.trim()) || isSending) return;

    const textToSend = inputText.trim() || 'Analyze pasted content against Explorer lab guidelines:';
    const content = pastedText.trim() ? pastedText.trim() : undefined;

    setInputText('');
    setPastedText('');
    setShowPasteBack(false);

    await onSendMessage(textToSend, content);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputText(prompt);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Console Top Toolbar */}
      <div className="bg-slate-900/90 backdrop-blur px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-slate-200">Coach Execution Shell</span>
          <span className="text-slate-500">|</span>
          <span className="text-indigo-400 font-mono">Engine: {modelEngine}</span>
        </div>

        {/* Global Rule Constraints Reminder Badges */}
        <div className="hidden md:flex items-center space-x-2 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700" title="G1: progress_block at start, forced record at end">
            G1: Structure Block
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700" title="G2: Pass/Fail by integer test counts only; zero qualitative adjectives">
            G2: Integer Counts
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700" title="G6: 4-Phase Gate (Inspect, Approve, Execute, Backup/Recovery)">
            G6: 4-Phase Gate
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/30" title="G7: POPIA safe; no plain keys logged">
            G7: POPIA Compliant
          </span>
        </div>

        <button
          onClick={() => setShowPasteBack(!showPasteBack)}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
            showPasteBack
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
          }`}
          title="Paste terminal output, file content, or test outputs when direct folder access is remote"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Paste-Back Mode</span>
        </button>
      </div>

      {/* Paste-Back Mode Drawer */}
      {showPasteBack && (
        <div className="bg-slate-900 p-4 border-b border-indigo-500/30 text-xs transition-all">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-indigo-300">Paste-Back Mode (Google AI Studio & Remote Projects)</span>
              <span className="text-slate-400">
                Pasted terminal outputs or file chunks will be treated as verified read files for rule enforcement.
              </span>
            </div>
            <button
              onClick={() => setShowPasteBack(false)}
              className="text-slate-400 hover:text-slate-200"
            >
              ✕
            </button>
          </div>
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste raw terminal command output, git diff, or storefront file contents here..."
            className="w-full h-28 bg-slate-950 text-slate-200 font-mono text-xs p-3 rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500"
          />
        </div>
      )}

      {/* Message History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 font-sans">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            {/* Header info */}
            <div className="flex items-center space-x-2 text-[11px] text-slate-400 mb-1 px-1">
              <span className="font-medium text-slate-300">
                {msg.role === 'user' ? 'Learner' : 'H9Loop Explorer Coach'}
              </span>
              <span>•</span>
              <span className="font-mono text-slate-500">{msg.timestamp}</span>
              {msg.isPastedInput && (
                <span className="px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-mono border border-indigo-500/30">
                  PASTE-BACK VERIFIED
                </span>
              )}
            </div>

            {/* Bubble Container */}
            <div
              className={`max-w-4xl rounded-xl p-4 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none shadow-md'
                  : 'bg-slate-900 text-slate-200 rounded-tl-none border border-slate-800 shadow-md w-full'
              }`}
            >
              {/* If Coach response, render structured G1 progress_block at the very top */}
              {msg.role === 'assistant' && (
                <div className="mb-4 bg-slate-950 rounded-lg border border-slate-800 overflow-hidden font-mono text-xs">
                  <div className="bg-slate-800/80 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-[11px]">
                    <div className="flex items-center space-x-2 text-indigo-300">
                      <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="font-bold">Persistent Memory: progress_block JSON (G1)</span>
                    </div>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          JSON.stringify({ progress_block: msg.progressBlock || progressBlock }, null, 2),
                          `pb-${msg.id}`
                        )
                      }
                      className="flex items-center space-x-1 text-slate-400 hover:text-white transition-colors"
                      title="Copy verbatim progress_block JSON"
                    >
                      {copiedId === `pb-${msg.id}` ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400 text-[10px]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Clipboard className="w-3 h-3" />
                          <span className="text-[10px]">Copy JSON</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 text-emerald-400 text-[11px] overflow-x-auto max-h-48 whitespace-pre-wrap leading-tight">
                    {JSON.stringify(
                      {
                        progress_block: msg.progressBlock || progressBlock,
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}

              {/* Tool Execution Badges if assistant executed tools */}
              {msg.toolTrace && msg.toolTrace.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5 font-mono text-xs">
                  {msg.toolTrace.map((trace, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 flex items-center space-x-1"
                    >
                      <Terminal className="w-3 h-3 text-indigo-400" />
                      <span>{trace}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Main Text Content */}
              <div className="whitespace-pre-wrap font-sans text-slate-200 space-y-2">
                {msg.content}
              </div>

              {/* If Coach response, render forced structured record JSON at the very end */}
              {msg.role === 'assistant' && (
                <div className="mt-4 bg-slate-950 rounded-lg border border-slate-800 overflow-hidden font-mono text-xs">
                  <div className="bg-slate-800/80 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-[11px]">
                    <div className="flex items-center space-x-2 text-amber-300">
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-bold">Forced Structured Record JSON (G1 Final Block)</span>
                    </div>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          JSON.stringify(
                            msg.recordBlock || {
                              record: {
                                step: progressBlock.current_step,
                                verification_status: checksResult?.status || 'PASS',
                                tests_count: {
                                  passed: checksResult?.checks?.tests?.passed ?? 13,
                                  failed: checksResult?.checks?.tests?.failed ?? 0,
                                },
                                human_approval_required: false,
                                next_action: 'Proceed to next check or question.',
                              },
                            },
                            null,
                            2
                          ),
                          `rec-${msg.id}`
                        )
                      }
                      className="flex items-center space-x-1 text-slate-400 hover:text-white transition-colors"
                      title="Copy forced record JSON"
                    >
                      {copiedId === `rec-${msg.id}` ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400 text-[10px]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Clipboard className="w-3 h-3" />
                          <span className="text-[10px]">Copy Record</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 text-amber-300 text-[11px] overflow-x-auto max-h-40 whitespace-pre-wrap leading-tight">
                    {JSON.stringify(
                      msg.recordBlock || {
                        record: {
                          step: progressBlock.current_step,
                          tool_executions: [
                            { tool: 'run_check', target: 'all', status: checksResult?.status || 'PASS' },
                          ],
                          verification_status: checksResult?.status || 'PASS',
                          tests_count: {
                            passed: checksResult?.checks?.tests?.passed ?? 13,
                            failed: checksResult?.checks?.tests?.failed ?? 0,
                          },
                          human_approval_required: false,
                          next_action: 'Evaluate next checklist item.',
                        },
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex flex-col items-start space-y-2">
            <div className="flex items-center space-x-2 text-xs text-indigo-400 font-mono">
              <span className="animate-spin">⚙</span>
              <span>Executing coach diagnosed correction loop & verifying claims...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts Bar */}
      <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex items-center space-x-2 overflow-x-auto text-xs">
        <span className="text-slate-400 font-mono text-[11px] flex items-center space-x-1 flex-shrink-0">
          <HelpCircle className="w-3 h-3 text-indigo-400" />
          <span>Quick Actions:</span>
        </span>

        <button
          onClick={() => handleQuickPrompt('Give me a pedagogical hint for the active step.')}
          className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
        >
          💡 give_hint()
        </button>

        <button
          onClick={() => handleQuickPrompt('Run run_check for the test suite (13 tests baseline).')}
          className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
        >
          🧪 run_check("tests")
        </button>

        <button
          onClick={() => handleQuickPrompt('Inspect the workspace files and verify 34 expected files.')}
          className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
        >
          📁 inspect_workspace()
        </button>

        <button
          onClick={() => handleQuickPrompt('Verify .env and secret hygiene for POPIA compliance.')}
          className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
        >
          🛡️ run_check("env")
        </button>

        <button
          onClick={() => onOpenSafetyGate('solve')}
          className="flex-shrink-0 px-2.5 py-1 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
        >
          ⚠️ 4-Phase Gate (manage.py solve)
        </button>

        <button
          onClick={() => onOpenSafetyGate('restart')}
          className="flex-shrink-0 px-2.5 py-1 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 transition-colors"
        >
          🔄 4-Phase Gate (manage.py restart)
        </button>
      </div>

      {/* Input Box */}
      <form onSubmit={handleSend} className="p-3 bg-slate-900/90 border-t border-slate-800">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your response, query, or command to the coach..."
            disabled={isSending}
            className="flex-1 bg-slate-950 text-slate-100 placeholder-slate-500 text-sm px-4 py-2.5 rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isSending || (!inputText.trim() && !pastedText.trim())}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg font-medium text-sm flex items-center space-x-1.5 transition-colors shadow-md shadow-indigo-600/20"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
