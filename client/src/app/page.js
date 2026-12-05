
import Link from "next/link";
import {
  Wallet,
  BriefcaseBusiness,
  Code,
  GraduationCap,
  HeartPulse,
  ChartNoAxesCombined,
  PenLine,
  Plane,
  ArrowUpRight,
  Sparkles,
  UserRound,
  MoveRight,
} from "lucide-react";

const specialists = [
  {
    id: "finance",
    name: "Finance Advisor",
    description: "Manage money, budgets and savings.",
    icon: Wallet,
    color: "emerald",
  },
  {
    id: "career",
    name: "Career Counselor",
    description: "Build your career and prepare for interviews.",
    icon: BriefcaseBusiness,
    color: "blue",
  },
  {
    id: "coding",
    name: "Coding Assistant",
    description: "Learn programming and solve coding problems.",
    icon: Code,
    color: "violet",
  },
  {
    id: "study",
    name: "Study Tutor",
    description: "Learn subjects and prepare for exams.",
    icon: GraduationCap,
    color: "amber",
  },
  {
    id: "health",
    name: "Health & Wellness",
    description: "Explore fitness and healthy lifestyle habits.",
    icon: HeartPulse,
    color: "pink",
  },
  {
    id: "business",
    name: "Business Consultant",
    description: "Develop business ideas and strategies.",
    icon: ChartNoAxesCombined,
    color: "cyan",
  },
  {
    id: "writing",
    name: "Writing Assistant",
    description: "Create professional writing and content.",
    icon: PenLine,
    color: "orange",
  },
  {
    id: "travel",
    name: "Travel Planner",
    description: "Plan trips, itineraries and budgets.",
    icon: Plane,
    color: "teal",
  },
];

const colorStyles = {
  emerald: "bg-emerald-500/15 text-emerald-400",
  blue: "bg-blue-500/15 text-blue-400",
  violet: "bg-violet-500/15 text-violet-400",
  amber: "bg-amber-500/15 text-amber-400",
  pink: "bg-pink-500/15 text-pink-400",
  cyan: "bg-cyan-500/15 text-cyan-400",
  orange: "bg-orange-500/15 text-orange-400",
  teal: "bg-teal-500/15 text-teal-400",
};

export default function Home() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col bg-slate-950 px-5 py-8 text-white sm:px-8 sm:py-10 lg:px-12">
      <div className="mx-auto w-full max-w-7xl">
        <section className="dashboard-hero relative isolate mb-12 overflow-hidden rounded-[2rem] border border-violet-400/15 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 px-6 py-9 shadow-2xl shadow-black/20 sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full bg-violet-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-40 left-1/3 -z-10 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl"
          />

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3.5 py-2 text-xs font-medium tracking-wide text-violet-200">
                <Sparkles size={15} />
                YOUR PERSONAL AI WORKSPACE
              </div>
              <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Make room for your
                <span className="text-violet-300"> next big idea.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Get focused guidance for the things you want to learn, build,
                and accomplish. Choose a specialist and start a conversation.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="#specialists"
                  className="dashboard-cta inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400"
                >
                  Explore specialists
                  <MoveRight size={17} />
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-300/40 hover:bg-white/10"
                >
                  <UserRound size={17} />
                  Your profile
                </Link>
              </div>
            </div>

            <aside className="dashboard-summary rounded-2xl border border-white/10 bg-slate-950/45 p-5 backdrop-blur">
              <p className="text-sm font-semibold text-white">A workspace for every goal</p>
              <div className="mt-4 space-y-4">
                {[
                  ["01", "Find the right expertise", "Explore focused AI specialists."],
                  ["02", "Keep your work in context", "Return to your conversations."],
                  ["03", "Make it feel like yours", "Personalize your assistant."],
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-3">
                    <span className="mt-0.5 text-xs font-semibold text-violet-300">
                      {number}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-100">{title}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </section>

        <section id="specialists" className="scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                Find your focus
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                Meet your AI specialists
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Choose an assistant that fits what you want to work on.
              </p>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300">
              {specialists.length} areas of expertise
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {specialists.map((specialist, index) => {
              const Icon = specialist.icon;

              return (
                <Link
                  key={specialist.id}
                  href={`/chat/${specialist.id}`}
                  className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-slate-900 hover:shadow-xl hover:shadow-violet-950/20"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colorStyles[specialist.color]}`}
                    >
                      <Icon size={22} />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-white">
                    {specialist.name}
                  </h3>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                    {specialist.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-sm font-medium text-violet-300">
                    Start a conversation
                    <ArrowUpRight
                      size={17}
                      className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <footer className="mx-auto mt-auto w-full max-w-7xl pt-14">
        <div className="flex flex-col gap-5 border-t border-slate-800 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-slate-200">AI ChatBot Platform</p>
            <p className="mt-1 text-xs text-slate-500">
              Thoughtful tools for your next idea.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-slate-400">
            <Link href="/" className="transition hover:text-violet-300">
              Dashboard
            </Link>
            <Link href="/profile" className="transition hover:text-violet-300">
              Profile
            </Link>
            <Link href="/settings" className="transition hover:text-violet-300">
              Settings
            </Link>
          </nav>
          <p className="text-xs text-slate-500">
            AI ChatBot Platform · Your personal AI workspace
          </p>
        </div>
      </footer>
    </main>
  );
}
