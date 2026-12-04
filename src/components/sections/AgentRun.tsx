import { useEffect, useState } from "react";
import { Check, CircleDashed, LoaderCircle, Play, RotateCcw } from "lucide-react";
import { agentDemo } from "@/config/site";
import { cn } from "@/lib/cn";

/**
 * Illustrative animation of how one agent run is supervised during a build.
 * Clearly labelled as a demo; nothing here calls a model or claims a metric.
 */
export function AgentRun() {
  const total = agentDemo.length;
  const [completed, setCompleted] = useState(0);
  const [running, setRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    if (!running) return;

    const timer = window.setTimeout(() => {
      const next = Math.min(completed + 1, total);
      setCompleted(next);
      if (next >= total) setRunning(false);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [running, completed, total]);

  const start = () => {
    if (running) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setHasRun(true);
    if (reduced) {
      setCompleted(total);
      setRunning(false);
      return;
    }
    setCompleted(0);
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setCompleted(0);
    setHasRun(false);
  };

  const progress = Math.round((completed / total) * 100);
  const done = completed >= total;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-ink-raised">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/40 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              running ? "status-live bg-ember" : done ? "bg-success" : "bg-faint",
            )}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            agent.run
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          {running ? "executing" : done ? "approved" : "idle"}
        </span>
      </div>

      <div className="p-5 md:p-6">
        <ol className="space-y-1.5">
          {agentDemo.map((step, index) => {
            const isDone = index < completed;
            const isActive = running && index === completed;
            return (
              <li
                key={step.index}
                className={cn(
                  "relative rounded-lg border px-4 py-3.5 transition-colors duration-500",
                  isActive && "agent-scan",
                  isActive
                    ? "border-ember/40 bg-ember/[0.04]"
                    : isDone
                      ? "border-line bg-surface/30"
                      : "border-line/60",
                )}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[9px]",
                      isDone
                        ? "border-success/40 bg-success/10 text-success"
                        : isActive
                          ? "border-ember/50 bg-ember/10 text-ember"
                          : "border-line text-faint",
                    )}
                  >
                    {isDone ? (
                      <Check className="size-3" strokeWidth={2} />
                    ) : isActive ? (
                      <LoaderCircle className="size-3 animate-spin" strokeWidth={2} />
                    ) : (
                      <CircleDashed className="size-3" strokeWidth={1.75} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={cn(
                          "text-[13px] font-medium",
                          isDone || isActive ? "text-bone" : "text-muted",
                        )}
                      >
                        <span className="mr-2 font-mono text-[10px] text-faint">
                          {step.index}
                        </span>
                        {step.title}
                      </p>
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                        {isDone ? "done" : isActive ? "running" : "queued"}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] leading-snug text-faint">
                      {step.detail}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 flex items-center gap-3">
          <div
            className="h-px flex-1 bg-line"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Agent run progress"
          >
            <div
              className="h-px bg-ember transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="font-mono text-[10px] tracking-[0.14em] text-faint">
            {String(progress).padStart(3, "0")}%
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-[26ch] font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-faint">
            Illustrative demo · not a live model
          </p>
          {hasRun ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-line-strong hover:text-bone"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Reset
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              className="btn-shine relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-bone px-4 py-2 text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ember"
            >
              <Play className="size-3" aria-hidden="true" />
              Run the demo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
