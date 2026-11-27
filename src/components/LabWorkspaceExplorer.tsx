import React, { useState, useEffect } from 'react';
import {
  FileText,
  Folder,
  ChevronRight,
  ChevronDown,
  Code,
  Shield,
  Save,
  RotateCcw,
  History,
  FileCode,
  Check,
  AlertTriangle,
} from 'lucide-react';

interface FileTreeItem {
  name: string;
  relPath: string;
  isDirectory: boolean;
  size?: number;
}

interface LabWorkspaceExplorerProps {
  onOpenSafetyGate: (action: string, filePath?: string, content?: string) => void;
}

export const LabWorkspaceExplorer: React.FC<LabWorkspaceExplorerProps> = ({ onOpenSafetyGate }) => {
  const [activeFile, setActiveFile] = useState<string>('main.py');
  const [fileContent, setFileContent] = useState<string>('');
  const [editedContent, setEditedContent] = useState<string>('');
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [fileList, setFileList] = useState<string[]>([
    'main.py',
    'agents.py',
    'tools.py',
    'config.py',
    'data.py',
    'manage.py',
    'README.md',
    'requirements.txt',
    'CLAUDE.md',
    '.env.example',
    '.gitignore',
    '.claude/conventions.md',
    '.claude/commands/explore.md',
    'prompts/explore_agent.txt',
    'prompts/system_prompt.txt',
    'storefront/app.py',
    'storefront/models.py',
    'storefront/utils.py',
    'storefront/api/__init__.py',
    'storefront/api/routes.py',
    'storefront/api/middleware.py',
    'storefront/tests/__init__.py',
    'storefront/tests/test_app.py',
    'storefront/tests/test_models.py',
    'storefront/tests/test_routes.py',
    'coach/explorer_check.py',
    'coach/skills/skill-prepare.md',
    'coach/skills/skill-first-look.md',
    'coach/skills/skill-orient-configure.md',
    'coach/skills/skill-tool-choice.md',
    'coach/skills/skill-docs-tool.md',
    'coach/skills/skill-helper-notes.md',
    'coach/skills/skill-skill-docs.md',
    'coach/deliverables_helper.py',
  ]);

  const loadFile = async (path: string) => {
    setIsLoadingFile(true);
    setActiveFile(path);
    try {
      const res = await fetch('/api/workspace/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ relPath: path }),
      });
      const data = await res.json();
      if (data.success && !data.isDirectory) {
        setFileContent(data.content);
        setEditedContent(data.content);
      } else {
        setFileContent(`// Could not load file: ${data.error || 'Unknown error'}`);
        setEditedContent('');
      }
    } catch (err: any) {
      setFileContent(`// Error loading file: ${err.message}`);
      setEditedContent('');
    } finally {
      setIsLoadingFile(false);
    }
  };

  useEffect(() => {
    loadFile('main.py');
  }, []);

  const hasModifications = editedContent !== fileContent;

  const handleSaveAttempt = () => {
    // Phase 1 to Phase 2: Opens safety gate modal with details
    onOpenSafetyGate('write', activeFile, editedContent);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[calc(100vh-12rem)]">
      {/* Workspace Bar */}
      <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2">
          <Folder className="w-4 h-4 text-indigo-400" />
          <span className="font-semibold text-slate-200">Lab Workspace File Inspector</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400 font-mono">04_developer_productivity/</span>
        </div>

        <div className="flex items-center space-x-3">
          {hasModifications && (
            <span className="text-amber-400 font-mono text-xs flex items-center space-x-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Unsaved changes</span>
            </span>
          )}

          <button
            onClick={handleSaveAttempt}
            disabled={!hasModifications}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-medium text-xs transition-colors shadow-sm"
            title="Applies write through 4-Phase Safety Gate with automated backup"
          >
            <Shield className="w-3.5 h-3.5 text-indigo-200" />
            <span>4-Phase Gate Save</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: 34 files list */}
        <div className="w-64 bg-slate-950/60 border-r border-slate-800 overflow-y-auto p-2 text-xs font-mono">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 mb-1">
            Repository Files ({fileList.length})
          </div>
          <div className="space-y-0.5">
            {fileList.map((f) => {
              const isSelected = activeFile === f;
              const isStorefront = f.startsWith('storefront/');
              const isCoach = f.startsWith('coach/');

              return (
                <button
                  key={f}
                  onClick={() => loadFile(f)}
                  className={`w-full text-left px-2.5 py-1.5 rounded flex items-center space-x-2 truncate transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <FileCode className={`w-3.5 h-3.5 flex-shrink-0 ${
                    isSelected ? 'text-white' : isStorefront ? 'text-blue-400' : isCoach ? 'text-emerald-400' : 'text-slate-400'
                  }`} />
                  <span className="truncate">{f}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Code Viewer / Editor */}
        <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
          {/* Active file metadata banner */}
          <div className="bg-slate-900/60 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
            <span className="text-indigo-300 font-semibold">{activeFile}</span>
            <div className="flex items-center space-x-3 text-slate-400">
              <span>Lines: {fileContent.split('\n').length}</span>
              <span>POPIA: Sanitized</span>
            </div>
          </div>

          {/* Editor Textarea */}
          <div className="flex-1 overflow-auto relative">
            {isLoadingFile ? (
              <div className="p-8 text-center text-slate-500 font-mono text-xs">Loading file content...</div>
            ) : (
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                spellCheck={false}
                className="w-full h-full bg-slate-950 text-slate-200 font-mono text-xs p-4 focus:outline-none resize-none leading-relaxed"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
