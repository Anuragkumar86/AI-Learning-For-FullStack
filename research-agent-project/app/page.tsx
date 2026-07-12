'use client';

import { useMemo, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';

function formatToolLabel(type: string) {
  return type
    .replace(/^tool-/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, char => char.toUpperCase());
}

function toolTone(state: string) {
  switch (state) {
    case 'input-streaming':
      return 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30';
    case 'input-available':
      return 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30';
    case 'output-available':
      return 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30';
    case 'output-error':
      return 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30';
    default:
      return 'bg-slate-500/15 text-slate-300 ring-1 ring-slate-400/30';
  }
}

function toolStateLabel(state: string) {
  switch (state) {
    case 'input-streaming':
      return 'Thinking';
    case 'input-available':
      return 'Ready';
    case 'output-available':
      return 'Done';
    case 'output-error':
      return 'Error';
    default:
      return state;
  }
}

function statusTone(status: 'submitted' | 'streaming' | 'ready' | 'error') {
  switch (status) {
    case 'ready':
      return 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30';
    case 'submitted':
    case 'streaming':
      return 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30';
    case 'error':
      return 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30';
  }
}

type ToolPart = {
  type: string;
  toolCallId?: string;
  state: 'input-streaming' | 'input-available' | 'output-available' | 'output-error';
  input?: unknown;
  output?: unknown;
  errorText?: string;
};

function isToolPart(part: unknown): part is ToolPart {
  return (
    typeof part === 'object' &&
    part !== null &&
    'type' in part &&
    typeof (part as { type?: unknown }).type === 'string' &&
    (part as { type: string }).type.startsWith('tool-')
  );
}

export default function Page() {
  const [question, setQuestion] = useState('Research the top 5 JavaScript frameworks in 2025');

  const { messages, sendMessage, status, error, stop, resumeStream } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/research',
    }),
  });

  const steps = useMemo(() => {
    const map = new Map<string, ToolPart & { label: string }>();

    for (const message of messages) {
      for (const [index, part] of (message.parts ?? []).entries()) {
        if (!isToolPart(part)) continue;
        const id = part.toolCallId ?? `${message.id}-${index}`;
        map.set(id, {
          ...part,
          label: formatToolLabel(part.type),
        });
      }
    }

    return Array.from(map.values());
  }, [messages]);

  const latestAssistant = [...messages].reverse().find(message => message.role === 'assistant');
  const isBusy = status === 'submitted' || status === 'streaming';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isBusy) return;

    await sendMessage(
      { text: trimmed },
      {
        body: {
          topic: trimmed,
          prompt: trimmed,
        },
      }
    );
  }

  function renderCompactPart(part: any) {
    if (part.type === 'text') {
      return (
        <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-100">
          {part.text}
        </p>
      );
    }

    if (isToolPart(part)) {
      return (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-sm font-semibold text-white">{formatToolLabel(part.type)}</h4>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${toolTone(
                part.state
              )}`}
            >
              {toolStateLabel(part.state)}
            </span>
          </div>

          {part.state === 'input-streaming' || part.state === 'input-available' ? (
            <pre className="mt-3 max-h-44 overflow-auto rounded-xl bg-slate-900 p-3 text-xs leading-6 text-slate-300">
              {JSON.stringify(part.input, null, 2)}
            </pre>
          ) : null}

          {part.state === 'output-available' ? (
            <pre className="mt-3 max-h-52 overflow-auto rounded-xl bg-slate-900 p-3 text-xs leading-6 text-slate-300">
              {JSON.stringify(part.output, null, 2)}
            </pre>
          ) : null}

          {part.state === 'output-error' ? (
            <div className="mt-3 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">
              {part.errorText ?? 'Tool failed.'}
            </div>
          ) : null}
        </div>
      );
    }

    return null;
  }

  return (
    <main className="min-h-screen bg-[#050816] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
        <header className="mb-8 border-b border-white/5 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-300/80">
            Week 7 · Day 6
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white lg:text-5xl">
            Streaming Research Agent
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 lg:text-base">
            Research a topic, watch the agent search and read sources in real time,
            and save the findings to PostgreSQL.
          </p>
        </header>

        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="space-y-6 xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)] xl:overflow-y-auto xl:pr-1">
            <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 shadow-2xl shadow-black/20 backdrop-blur">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-white">Start a research run</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Enter a question and the agent will do the rest.
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusTone(status)}`}>
                  {status}
                </span>
              </div>

              <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="question" className="mb-2 block text-sm font-medium text-slate-300">
                    Research question
                  </label>
                  <textarea
                    id="question"
                    rows={6}
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    placeholder="Research the top 5 JavaScript frameworks in 2025"
                    className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isBusy ? 'Researching…' : 'Start research'}
                  </button>

                  {isBusy ? (
                    <button
                      type="button"
                      onClick={stop}
                      className="rounded-2xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
                    >
                      Stop
                    </button>
                  ) : null}

                  {status === 'error' ? (
                    <button
                      type="button"
                      onClick={resumeStream}
                      className="rounded-2xl border border-amber-700 px-4 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/10"
                    >
                      Resume
                    </button>
                  ) : null}
                </div>
              </form>
            </section>

            <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
              <h2 className="text-lg font-semibold text-white">Status</h2>
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm leading-6 text-slate-300">
                {error ? (
                  <div className="rounded-xl bg-rose-500/10 p-3 text-rose-200">
                    Something went wrong while streaming the response.
                    <div className="mt-2 text-xs text-rose-200/80">
                      {error.message}
                    </div>
                  </div>
                ) : (
                  <>
                    The agent updates this page step by step. Tool calls appear on the right,
                    and the final answer renders as a clean card instead of a huge JSON wall.
                  </>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
              <h2 className="text-lg font-semibold text-white">How it works</h2>
              <ol className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">1. You send a research question.</li>
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">2. The agent searches the web and reads sources.</li>
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">3. It saves the final findings to PostgreSQL.</li>
                <li className="rounded-2xl bg-slate-950/60 px-4 py-3">4. The UI shows the process in a compact live timeline.</li>
              </ol>
            </section>
          </aside>

          <section className="space-y-6 min-w-0">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
              <div className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">Step timeline</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Each tool call is shown as a small card.
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-white/10">
                    {steps.length} steps
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {steps.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-700 px-4 py-8 text-sm leading-6 text-slate-500">
                      No steps yet. Start a research run to see search, read, and save actions here.
                    </div>
                  ) : (
                    steps.map(step => (
                      <div key={step.toolCallId ?? step.label} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-semibold text-white">{step.label}</h3>
                            <p className="mt-1 text-xs text-slate-500">{toolStateLabel(step.state)}</p>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${toolTone(step.state)}`}>
                            {step.state}
                          </span>
                        </div>

                        {step.state === 'input-streaming' || step.state === 'input-available' ? (
                          <pre className="mt-3 max-h-44 overflow-auto rounded-xl bg-slate-900 p-3 text-xs leading-6 text-slate-300">
                            {JSON.stringify(step.input, null, 2)}
                          </pre>
                        ) : null}

                        {step.state === 'output-available' ? (
                          <pre className="mt-3 max-h-52 overflow-auto rounded-xl bg-slate-900 p-3 text-xs leading-6 text-slate-300">
                            {JSON.stringify(step.output, null, 2)}
                          </pre>
                        ) : null}

                        {step.state === 'output-error' ? (
                          <div className="mt-3 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">
                            {step.errorText ?? 'Tool failed.'}
                          </div>
                        ) : null}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
                <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-white">Live conversation</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Assistant messages are rendered from their parts so tool calls stay structured.
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-white/10">
                    {messages.length} messages
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {messages.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-700 px-4 py-8 text-sm leading-6 text-slate-500">
                      The streamed answer will appear here. Long outputs stay wrapped and scroll inside their own card,
                      so the whole page does not get a horizontal scrollbar.
                    </div>
                  ) : (
                    messages.map(message => (
                      <article key={message.id} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4 min-w-0 overflow-hidden">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                              {message.role}
                            </span>
                            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                              {message.status}
                            </span>
                          </div>
                          <span className="max-w-[45%] truncate text-[11px] text-slate-500">
                            {message.id}
                          </span>
                        </div>

                        <div className="mt-4 space-y-3 min-w-0">
                          {message.parts.map((part: any, index: number) => (
                            <div key={index} className="min-w-0">
                              {renderCompactPart(part)}
                            </div>
                          ))}
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            </div>

            {latestAssistant ? (
              <section className="rounded-3xl border border-slate-800/80 bg-white/5 p-5 backdrop-blur">
                <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-white">Final answer</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      A cleaner reading view for the latest assistant response.
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                  <div className="space-y-4">
                    {latestAssistant.parts.map((part: any, index: number) => (
                      <div key={index}>{renderCompactPart(part)}</div>
                    ))}
                  </div>
                </div>
              </section>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
