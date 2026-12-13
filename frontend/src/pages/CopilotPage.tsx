import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Database,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import {
  DashboardLayout,
  type ActiveNavSection,
} from '../layouts/DashboardLayout';
import {
  fetchCopilotSuggestions,
  sendCopilotMessage,
} from '../services/api';
import type {
  CopilotEvidenceItem,
  CopilotSuggestionsResponse,
} from '../types/api';

interface CopilotPageProps {
  onNavigate: (section: ActiveNavSection) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  evidence?: CopilotEvidenceItem[];
  suggestions?: string[];
  model?: string;
}

const MAX_MESSAGE_LENGTH = 2000;

function formatMessageTime(isoOrDate: string): string {
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CopilotPage({ onNavigate }: CopilotPageProps) {
  const [meta, setMeta] = useState<CopilotSuggestionsResponse | null>(null);
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaError, setMetaError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const loadSuggestions = useCallback(async (signal?: AbortSignal) => {
    setMetaLoading(true);
    setMetaError(null);
    try {
      const response = await fetchCopilotSuggestions(signal);
      if (!signal?.aborted) {
        setMeta(response);
      }
    } catch (err) {
      if (signal?.aborted) return;
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to load AI Business Copilot status.';
      setMetaError(msg);
    } finally {
      if (!signal?.aborted) {
        setMetaLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadSuggestions(controller.signal);
    return () => controller.abort();
  }, [loadSuggestions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, sendError]);

  const submitPrompt = useCallback(
    async (rawText: string, options?: { isRetry?: boolean }) => {
      if (sending) return;

      const trimmed = rawText.trim();
      if (!trimmed) {
        setValidationError('Please enter a question for the AI Business Copilot.');
        return;
      }
      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        setValidationError(
          `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`
        );
        return;
      }

      setValidationError(null);
      setSendError(null);
      setLastFailedPrompt(null);

      if (!options?.isRetry) {
        const userMessage: ChatMessage = {
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'user',
          content: trimmed,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, userMessage]);
        setInputValue('');
      }

      setSending(true);
      try {
        const result = await sendCopilotMessage({
          message: trimmed,
          conversation_id: conversationId,
        });

        setConversationId(result.conversation_id);
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'assistant',
          content: result.answer,
          timestamp: result.generated_at || new Date().toISOString(),
          evidence: result.evidence,
          suggestions: result.suggestions,
          model: result.model,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'AI Business Copilot could not generate a response right now.';
        setSendError(message);
        setLastFailedPrompt(trimmed);
      } finally {
        setSending(false);
        textareaRef.current?.focus();
      }
    },
    [conversationId, sending]
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(inputValue);
    }
  };

  const handleClearConversation = () => {
    if (sending) return;
    setMessages([]);
    setConversationId(null);
    setSendError(null);
    setLastFailedPrompt(null);
    setValidationError(null);
    textareaRef.current?.focus();
  };

  const suggestedQuestions = meta?.suggestions ?? [];
  const latestFollowUps =
    [...messages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.suggestions && m.suggestions.length > 0)
      ?.suggestions ?? [];

  return (
    <DashboardLayout activeNav="copilot" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        {/* A. Copilot Header */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                style={{ backgroundColor: '#7C6CF2' }}
              >
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-semibold text-[#101C35]">
                    AI Business Copilot
                  </h2>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: 'rgba(124, 108, 242, 0.12)',
                      color: '#5B4CD4',
                    }}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Read-Only
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#64748B]">
                  Ask questions in plain language using verified records across your
                  customers, sales pipeline, projects, tasks, finances, and analytics.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* AI Status Indicator */}
              {metaLoading ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Checking AI status
                </span>
              ) : meta?.ai_configured ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  AI Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                  <AlertCircle className="h-3.5 w-3.5" />
                  AI Not Configured
                </span>
              )}

              {/* Database Status Indicator */}
              {!metaLoading && meta && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                    meta.database_configured
                      ? 'border-cyan-200 bg-cyan-50 text-cyan-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <Database className="h-3.5 w-3.5" />
                  {meta.database_configured ? 'Live Workspace Data' : 'No Database'}
                </span>
              )}

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearConversation}
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear conversation
                </button>
              )}
            </div>
          </div>

          {metaError && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{metaError}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadSuggestions()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {!metaLoading && meta && !meta.ai_configured && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">AI service unavailable</p>
                <p className="mt-0.5 text-xs text-amber-800">
                  The backend AI provider key is not configured yet. Configure it on the
                  server to enable live AI Business Copilot responses.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Main Chat Workspace */}
        <section className="flex min-h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {/* Scrollable Message Thread or Empty State */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            {messages.length === 0 ? (
              <div className="mx-auto flex max-w-3xl flex-col items-center py-6 text-center">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: 'rgba(124, 108, 242, 0.12)',
                    color: '#7C6CF2',
                  }}
                >
                  <Bot className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#101C35]">
                  Ask anything about your business operations
                </h3>
                <p className="mt-1.5 max-w-xl text-sm text-[#64748B]">
                  Copilot inspects real NexFlow figures to explain financial performance,
                  overdue invoices, pipeline conversion, project timelines, and urgent
                  tasks — without modifying your records.
                </p>

                {/* Suggested Questions Grid */}
                <div className="mt-7 w-full text-left">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#8B91A8]">
                      Suggested Questions
                    </span>
                    <span className="text-xs text-[#8B91A8]">
                      Click any prompt to run
                    </span>
                  </div>

                  {metaLoading ? (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {[1, 2, 3, 4].map((item) => (
                        <div
                          key={item}
                          className="h-12 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
                        />
                      ))}
                    </div>
                  ) : suggestedQuestions.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {suggestedQuestions.map((question) => (
                        <button
                          key={question}
                          type="button"
                          disabled={sending}
                          onClick={() => void submitPrompt(question)}
                          className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F5F7FB]/70 px-4 py-3 text-left text-sm font-medium text-[#101C35] transition hover:border-[#7C6CF2]/60 hover:bg-white hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <span>{question}</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B91A8] transition group-hover:text-[#7C6CF2]" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                      Type a question below to start a conversation with AI Business
                      Copilot.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="mx-auto flex max-w-4xl flex-col gap-5">
                {messages.map((message) => {
                  const isUser = message.role === 'user';
                  return (
                    <div
                      key={message.id}
                      className={`flex items-start gap-3 ${
                        isUser ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isUser
                            ? 'bg-[#101C35] text-white'
                            : 'text-white'
                        }`}
                        style={!isUser ? { backgroundColor: '#7C6CF2' } : undefined}
                      >
                        {isUser ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                      </div>

                      <div
                        className={`flex max-w-[85%] flex-col gap-2 ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
                            isUser
                              ? 'bg-[#2563EB] text-white'
                              : 'border border-slate-200 bg-[#F5F7FB] text-[#101C35]'
                          }`}
                        >
                          <div className="whitespace-pre-wrap break-words">
                            {message.content}
                          </div>
                        </div>

                        {/* Evidence & Sources */}
                        {!isUser && message.evidence && message.evidence.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B91A8]">
                              Sources:
                            </span>
                            {message.evidence.map((item) => (
                              <button
                                key={`${message.id}-${item.module_section}-${item.module}`}
                                type="button"
                                title={item.summary}
                                onClick={() => onNavigate(item.module_section)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#101C35] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                              >
                                <span>{item.module}</span>
                                <ArrowUpRight className="h-3 w-3 text-[#8B91A8]" />
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2 px-1 text-[11px] text-[#8B91A8]">
                          <span>{isUser ? 'You' : 'AI Copilot'}</span>
                          {message.timestamp && (
                            <>
                              <span>·</span>
                              <span>{formatMessageTime(message.timestamp)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: '#7C6CF2' }}
                    >
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-[#F5F7FB] px-4 py-3 text-sm text-[#64748B]">
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        style={{ color: '#7C6CF2' }}
                      />
                      <span>Reviewing live NexFlow data and preparing answer...</span>
                    </div>
                  </div>
                )}

                {sendError && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{sendError}</span>
                    </div>
                    {lastFailedPrompt && (
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() =>
                          void submitPrompt(lastFailedPrompt, { isRetry: true })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry
                      </button>
                    )}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Compact Suggested Follow-up Chips when conversation is active */}
          {messages.length > 0 && latestFollowUps.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 sm:px-6">
              <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B91A8]">
                  Try next:
                </span>
                {latestFollowUps.slice(0, 3).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => void submitPrompt(prompt)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-[#101C35] transition hover:border-[#7C6CF2] hover:text-[#5B4CD4] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* D. Input Area */}
          <div className="border-t border-slate-200 bg-white p-4 sm:px-6 sm:py-4">
            <div className="mx-auto max-w-4xl">
              {validationError && (
                <p className="mb-2 text-xs font-medium text-rose-600">
                  {validationError}
                </p>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
                <div className="relative flex-1">
                  <textarea
                    ref={textareaRef}
                    rows={2}
                    value={inputValue}
                    maxLength={MAX_MESSAGE_LENGTH + 50}
                    disabled={sending}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about revenue, overdue invoices, pipeline deals, delayed projects, or priority tasks..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-[#F5F7FB]/70 px-4 py-3 text-sm text-[#101C35] placeholder:text-[#8B91A8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void submitPrompt(inputValue)}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Thinking</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B91A8]">
                <span>
                  Press <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 font-sans">Enter</kbd> to send,{' '}
                  <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 font-sans">Shift + Enter</kbd> for a new line.
                </span>
                <span>
                  {inputValue.trim().length}/{MAX_MESSAGE_LENGTH} · Answers cite live workspace records only
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default CopilotPage;
