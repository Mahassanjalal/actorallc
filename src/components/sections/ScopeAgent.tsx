import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RotateCcw, Sparkles } from "lucide-react";
import {
  recommendScope,
  scopeQuestions,
  type ScopeAnswers,
  type ScopeQuestion,
  type ScopeQuestionId,
} from "@/lib/scope";
import { services } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Phase = "asking" | "thinking" | "done";

/**
 * A three-question scoping agent that runs entirely in the browser.
 *
 * It is a deterministic, rule-based flow — not a language model — and says so
 * in the footer. Initial markup is identical on server and client, so the
 * prerendered page hydrates without a mismatch.
 */
export function ScopeAgent() {
  const [answers, setAnswers] = useState<
    Partial<Record<ScopeQuestionId, string>>
  >({});
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("asking");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const answeredCount = scopeQuestions.filter(
    (question) => answers[question.id] !== undefined,
  ).length;
  const isComplete = scopeQuestions.every(
    (question) => answers[question.id] !== undefined,
  );
  const recommendation =
    phase === "done" && isComplete
      ? recommendScope(answers as ScopeAnswers)
      : null;

  const choose = (question: ScopeQuestion, optionId: string) => {
    if (phase === "thinking") return;

    const next = { ...answers, [question.id]: optionId };
    setAnswers(next);

    const nextStep = scopeQuestions.findIndex(
      (entry) => next[entry.id] === undefined,
    );
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (timer.current) window.clearTimeout(timer.current);
    setPhase("thinking");

    timer.current = window.setTimeout(
      () => {
        if (nextStep === -1) {
          setPhase("done");
        } else {
          setStep(nextStep);
          setPhase("asking");
        }
      },
      reduced ? 80 : nextStep === -1 ? 950 : 640,
    );
  };

  const edit = (index: number) => {
    if (timer.current) window.clearTimeout(timer.current);
    setStep(index);
    setPhase("asking");
  };

  const reset = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setAnswers({});
    setStep(0);
    setPhase("asking");
  };

  const current = scopeQuestions[step];

  // Carry the three answers into the brief so the form opens prefilled with
  // the recommended practice and a draft description.
  const briefParams = new URLSearchParams({ service: recommendation?.serviceSlug ?? services[0].slug });
  for (const question of scopeQuestions) {
    const chosen = answers[question.id];
    if (chosen) briefParams.set(question.id, chosen);
  }
  const briefHref = `/start-a-project?${briefParams.toString()}`;

  return (
    <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-4">
        <p className="label">
          <span className="font-mono text-ember" aria-hidden="true">
            05
          </span>
          Scope agent
        </p>
        <h2
          id="scope-agent-heading"
          className="display-md mt-5 max-w-[16ch] text-bone"
        >
          Three answers. A <span className="serif-accent">directional</span> read.
        </h2>
        <p className="lede mt-6 max-w-sm">
          A small, honest assistant for the question every brief starts with:
          what is the real work? Answer three prompts and get a recommended
          practice, an indicative shape and the first moves.
        </p>
        <p className="mt-6 flex items-start gap-2 text-[13px] leading-relaxed text-faint">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-ember" aria-hidden="true" />
          Rule-based, not a language model. It runs locally — nothing you choose
          leaves this page.
        </p>
      </div>

      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-xl border border-line bg-ink-raised shadow-[0_40px_90px_-60px_rgba(234,176,100,0.35)]">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/40 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  phase === "thinking"
                    ? "status-live bg-ember"
                    : phase === "done"
                      ? "bg-success"
                      : "bg-ember",
                )}
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                actora.scope
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              {answeredCount}/{scopeQuestions.length} answered
            </span>
          </div>

          <div className="min-h-[26rem] p-6 md:p-8" aria-live="polite">
            {phase === "thinking" && (
              <div className="space-y-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember">
                  Drafting a directional read
                </p>
                <div className="space-y-3" aria-hidden="true">
                  <div className="h-3 w-2/3 animate-pulse rounded-full bg-surface-2" />
                  <div className="h-3 w-5/6 animate-pulse rounded-full bg-surface-2" />
                  <div className="h-3 w-1/2 animate-pulse rounded-full bg-surface-2" />
                </div>
                <p className="text-sm text-muted">
                  Matching the brief against the work we actually do…
                </p>
              </div>
            )}

            {phase === "asking" && current && (
              <div>
                {answeredCount > 0 && (
                  <ul className="mb-7 flex flex-wrap gap-2">
                    {scopeQuestions.map((question, index) => {
                      const chosen = answers[question.id];
                      if (!chosen) return null;
                      const label =
                        question.options.find((option) => option.id === chosen)
                          ?.label ?? chosen;
                      return (
                        <li key={question.id}>
                          <button
                            type="button"
                            onClick={() => edit(index)}
                            className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-ember/40 hover:text-bone"
                          >
                            <span className="text-ember">{question.index}</span>
                            {label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  Step {current.index}
                </p>
                <h3 className="mt-3 text-xl tracking-[-0.02em] text-bone md:text-2xl">
                  {current.prompt}
                </h3>
                <p className="mt-2 text-[12.5px] text-faint">{current.hint}</p>

                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {current.options.map((option) => {
                    const selected = answers[current.id] === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => choose(current, option.id)}
                        className={cn(
                          "group/option flex flex-col items-start gap-1 rounded-lg border p-4 text-left transition-all duration-300",
                          selected
                            ? "border-ember/50 bg-ember/[0.06]"
                            : "border-line hover:-translate-y-0.5 hover:border-line-strong hover:bg-white/[0.03]",
                        )}
                      >
                        <span className="flex w-full items-center justify-between gap-3 text-[13.5px] font-medium text-bone">
                          {option.label}
                          <span
                            aria-hidden="true"
                            className="font-mono text-[10px] text-faint transition-colors group-hover/option:text-ember"
                          >
                            →
                          </span>
                        </span>
                        <span className="text-[12px] leading-snug text-faint">
                          {option.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {phase === "done" && recommendation && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember">
                  Directional read
                </p>
                <h3 className="mt-3 text-2xl leading-snug tracking-[-0.025em] text-bone">
                  {recommendation.headline}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                  {recommendation.rationale}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-line bg-surface/40 p-4">
                    <p className="label text-faint">Recommended practice</p>
                    <Link
                      to={`/services#${recommendation.serviceSlug}`}
                      className="mt-2 inline-flex items-center gap-1.5 text-sm text-bone hover:text-ember-soft"
                    >
                      {recommendation.serviceTitle}
                      <span aria-hidden="true" className="text-ember">
                        ↗
                      </span>
                    </Link>
                  </div>
                  <div className="rounded-lg border border-line bg-surface/40 p-4">
                    <p className="label text-faint">Indicative shape</p>
                    <p className="mt-2 text-sm text-bone">
                      {recommendation.engagement}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="label text-faint">First moves</p>
                  <ol className="mt-3 space-y-2.5">
                    {recommendation.firstMoves.map((move, index) => (
                      <li
                        key={move}
                        className="flex gap-3 text-[13px] leading-snug text-muted"
                      >
                        <span className="font-mono text-[11px] text-ember">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {move}
                      </li>
                    ))}
                  </ol>
                </div>

                <p className="mt-5 text-[12px] leading-relaxed text-faint">
                  {recommendation.note}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button to={briefHref} size="md" showArrow>
                    Send this as a brief
                  </Button>
                  <Button variant="secondary" size="md" onClick={reset}>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Run it again
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
              Local · no data sent · no signup
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
              Actora — Austin, TX
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
