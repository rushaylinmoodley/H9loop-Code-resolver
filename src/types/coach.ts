export interface ProgressBlock {
  current_step: string;
  os: string;
  checklist_status: Record<string, 'PENDING' | 'IN_PROGRESS' | 'PASS' | 'FAIL'>;
  question_results: Record<string, 'UNATTEMPTED' | 'ATTEMPTED' | 'PASS' | 'FAIL'>;
  last_tool_output: any;
}

export interface RecordBlock {
  step: string;
  tool_executions: Array<{
    tool: string;
    target?: string;
    path?: string;
    result?: any;
    status?: string;
  }>;
  verification_status: string;
  tests_count: {
    passed: number;
    failed: number;
  };
  human_approval_required: boolean;
  next_action: string;
}

export interface CheckItemResult {
  check: string;
  status: 'PASS' | 'FAIL' | 'INFO' | 'WARN';
  [key: string]: any;
}

export interface AllChecksResult {
  check: string;
  status: 'PASS' | 'FAIL' | 'INFO';
  counts: {
    PASS?: number;
    FAIL?: number;
    INFO?: number;
    WARN?: number;
  };
  checks: Record<string, CheckItemResult>;
  stand_in?: string;
}

export type LLMEngine = 'Google AI Studio' | 'Google Antigravity' | 'Claude Code' | 'Codex';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  progressBlock?: ProgressBlock;
  recordBlock?: RecordBlock;
  toolTrace?: string[];
  isPastedInput?: boolean;
}
