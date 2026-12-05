
"use client";

import {
  Wallet,
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  HeartPulse,
  Building2,
  PenLine,
  Plane,
  Sparkles,
} from "lucide-react";

const promptsBySpecialist = {
  finance: [
    "Help me create a monthly budget.",
    "How can I start saving money?",
    "Explain the basics of investing.",
    "Give me tips to manage my expenses.",
  ],
  career: [
    "Help me prepare for a technical interview.",
    "Improve my professional resume.",
    "How can I find my first job?",
    "Create a career development plan for me.",
  ],
  coding: [
    "Explain JavaScript promises with examples.",
    "Help me debug my code.",
    "Teach me React from the basics.",
    "Suggest a full-stack project idea.",
  ],
  study: [
    "Create a study plan for my exams.",
    "Explain a difficult topic in simple words.",
    "Give me effective study techniques.",
    "Help me prepare for an upcoming exam.",
  ],
  health: [
    "Suggest healthy daily habits.",
    "How can I improve my sleep routine?",
    "Give me general fitness tips.",
    "Explain the importance of balanced nutrition.",
  ],
  business: [
    "Help me develop a business idea.",
    "Create a simple business plan.",
    "How can I market a new business?",
    "Explain how to identify target customers.",
  ],
  writing: [
    "Help me write a professional email.",
    "Improve my English writing.",
    "Write a compelling project description.",
    "Help me create a professional LinkedIn post.",
  ],
  travel: [
    "Plan a 3-day trip for me.",
    "Give me tips for budget travel.",
    "Create a travel packing checklist.",
    "Suggest a weekend travel itinerary.",
  ],
};

const specialistIcons = {
  finance: Wallet,
  career: BriefcaseBusiness,
  coding: Code2,
  study: GraduationCap,
  health: HeartPulse,
  business: Building2,
  writing: PenLine,
  travel: Plane,
};

export default function SuggestedPrompts({
  specialistId,
  onSelect,
}) {
  const prompts = promptsBySpecialist[specialistId] || [
    "How can you help me today?",
    "Give me some useful suggestions.",
    "Explain a topic in simple words.",
    "Help me solve a problem.",
  ];

  const Icon = specialistIcons[specialistId] || Sparkles;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-slate-950 px-4 py-7 sm:px-8 sm:py-10">
      <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-center">
        <div className="mb-7 text-center sm:mb-9">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-400 shadow-lg shadow-violet-950/10">
            <Icon size={27} />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
            A good place to begin
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            What would you like help with?
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Choose a suggestion or type your own question below.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {prompts.map((prompt, index) => (
            <button
              key={index}
              type="button"
              onClick={() => onSelect(prompt)}
              className="group flex min-h-[5.5rem] items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-left text-sm leading-6 text-slate-300 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white hover:shadow-lg hover:shadow-violet-950/10 sm:p-5"
            >
              <span className="flex items-start gap-3">
                <span className="mt-0.5 text-[11px] font-semibold text-slate-600">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{prompt}</span>
              </span>

              <Sparkles
                size={16}
                className="shrink-0 text-slate-600 transition group-hover:text-violet-400"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
