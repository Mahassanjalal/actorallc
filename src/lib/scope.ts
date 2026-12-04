import { services } from "@/config/site";

/**
 * Deterministic scoping logic for the on-page "scope agent".
 *
 * Everything runs in the browser: no model, no network request, no data
 * leaves the page. The output is deliberately framed as a directional read,
 * never as a quote — pricing and scope still come from a human conversation.
 */

export type ScopeQuestionId = "build" | "friction" | "clock";

export interface ScopeOption {
  id: string;
  label: string;
  detail: string;
}

export interface ScopeQuestion {
  id: ScopeQuestionId;
  index: string;
  prompt: string;
  hint: string;
  options: ScopeOption[];
}

export interface ScopeAnswers {
  build: string;
  friction: string;
  clock: string;
}

export interface ScopeRecommendation {
  serviceSlug: string;
  serviceTitle: string;
  headline: string;
  rationale: string;
  engagement: string;
  firstMoves: string[];
  note: string;
}

export const scopeQuestions: ScopeQuestion[] = [
  {
    id: "build",
    index: "01",
    prompt: "What are we building?",
    hint: "Pick the closest shape — the brief sharpens it later.",
    options: [
      {
        id: "product",
        label: "A customer-facing product",
        detail: "SaaS, portal, marketplace or platform",
      },
      {
        id: "internal",
        label: "An internal system",
        detail: "Ops, back office, dashboards, integrations",
      },
      {
        id: "agent",
        label: "An AI agent or automation",
        detail: "Work that should not need a person in the loop",
      },
      {
        id: "commerce",
        label: "Commerce or payments",
        detail: "A storefront, checkout or billing flow",
      },
      {
        id: "unsure",
        label: "Not sure yet",
        detail: "The problem is real; the shape is not",
      },
    ],
  },
  {
    id: "friction",
    index: "02",
    prompt: "Where does the friction live?",
    hint: "The honest bottleneck, not the symptom.",
    options: [
      {
        id: "manual",
        label: "Manual work",
        detail: "People doing what software should do",
      },
      {
        id: "data",
        label: "Scattered data",
        detail: "Spreadsheets, inboxes, systems that do not talk",
      },
      {
        id: "speed",
        label: "Slow delivery",
        detail: "Releases and decisions take too long",
      },
      {
        id: "experience",
        label: "Customer experience",
        detail: "People drop off before they get value",
      },
      {
        id: "unknown",
        label: "We cannot see it yet",
        detail: "It feels expensive, but it is not measured",
      },
    ],
  },
  {
    id: "clock",
    index: "03",
    prompt: "What is the clock?",
    hint: "Being honest here keeps the first step small.",
    options: [
      {
        id: "sprint",
        label: "A working slice in weeks",
        detail: "Prove it inside 4–6 weeks",
      },
      {
        id: "quarter",
        label: "A launch this quarter",
        detail: "Real scope, agreed up front",
      },
      {
        id: "explore",
        label: "We are exploring",
        detail: "Frame it before committing",
      },
    ],
  },
];

const buildPlans: Record<
  string,
  { slug: string; headline: string; rationale: string }
> = {
  product: {
    slug: "web-applications",
    headline: "A product your customers can rely on",
    rationale:
      "This is product work: a customer-facing surface that has to be fast, secure and coherent from the first session. We would start with the shortest path to first value, then widen.",
  },
  internal: {
    slug: "custom-software",
    headline: "An internal system that removes the workaround",
    rationale:
      "This is operational software. The win comes from modelling the workflow honestly and replacing the spreadsheet-and-inbox layer with one system your team trusts.",
  },
  agent: {
    slug: "ai-agents",
    headline: "An agent that owns one bounded workflow",
    rationale:
      "This is agentic work. The right first build is a single workflow with defined decision limits, an evaluation set and a human review path — not a broad assistant.",
  },
  commerce: {
    slug: "web-applications",
    headline: "A buying flow that gets out of the way",
    rationale:
      "This is commerce: fewer steps, faster pages and a payment path that does not leak trust. Instrument the funnel before redesigning it.",
  },
  unsure: {
    slug: "digital-transformation",
    headline: "Frame the problem before you build",
    rationale:
      "When the shape is unclear, building is a guess. A short framing engagement — one week inside the workflow — usually saves months of the wrong thing.",
  },
};

const engagementByClock: Record<string, string> = {
  sprint: "4–6 week slice — one workflow, in production",
  quarter: "8–12 week build — launch scope agreed up front",
  explore: "1–2 week framing engagement — no build commitment",
};

const movesByFriction: Record<string, string[]> = {
  manual: [
    "Map the manual steps an agent can own end-to-end",
    "Define the approval checkpoints before anything goes live",
    "Ship one bounded workflow and measure hours returned",
  ],
  data: [
    "Inventory the data you have and the gaps that cost you",
    "Stand up one shared source of truth",
    "Build the smallest surface people will actually open",
  ],
  speed: [
    "Trace where a decision or release actually stalls",
    "Cut the path to one deployable slice",
    "Instrument the cycle so improvement is visible",
  ],
  experience: [
    "Watch five real users complete the core job",
    "Rebuild the shortest path to first value",
    "Instrument drop-off and fix the top leak",
  ],
  unknown: [
    "Spend a week inside the workflow, not in a workshop",
    "Agree the one-page problem statement",
    "Prototype the riskiest assumption before committing",
  ],
};

const NOTE =
  "A directional read from three answers — not a proposal. The brief and a short conversation decide the real shape.";

export interface ScopeSelection {
  build?: string;
  friction?: string;
  clock?: string;
}

/**
 * Turns the three answers carried in the URL into a draft brief, so the
 * start-a-project form opens with the recommended practice already chosen.
 * Unknown or missing values are ignored rather than guessed.
 */
export function scopeBriefDraft(
  selection: ScopeSelection,
  serviceSlug?: string,
): string {
  const lines: string[] = [];

  for (const question of scopeQuestions) {
    const chosen = selection[question.id];
    if (!chosen) continue;
    const option = question.options.find((entry) => entry.id === chosen);
    if (!option) continue;
    lines.push(`- ${question.prompt} ${option.label}`);
  }

  if (lines.length === 0) return "";

  const practice = serviceSlug
    ? services.find((entry) => entry.slug === serviceSlug)?.title
    : undefined;

  return [
    "Scoped with the on-page scope agent:",
    ...lines,
    "",
    practice
      ? `Recommended practice: ${practice}. We would like to talk through the next step.`
      : "We would like to talk through the next step.",
  ].join("\n");
}

export function recommendScope(answers: ScopeAnswers): ScopeRecommendation {
  const plan = buildPlans[answers.build] ?? buildPlans.unsure;
  const service = services.find((entry) => entry.slug === plan.slug);

  return {
    serviceSlug: plan.slug,
    serviceTitle: service?.title ?? "Custom Software Development",
    headline: plan.headline,
    rationale: plan.rationale,
    engagement: engagementByClock[answers.clock] ?? engagementByClock.explore,
    firstMoves: movesByFriction[answers.friction] ?? movesByFriction.unknown,
    note: NOTE,
  };
}
