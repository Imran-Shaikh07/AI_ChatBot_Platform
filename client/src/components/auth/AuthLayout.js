import { Check, ShieldCheck, Sparkles } from "lucide-react";

const highlights = [
  "Focused AI specialists for your goals",
  "Private conversations in one workspace",
  "A personalized experience that feels like yours",
];

export default function AuthLayout({ children }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-8 text-white sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-36 h-[30rem] w-[30rem] rounded-full bg-blue-500/10 blur-3xl"
      />

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900/80 shadow-2xl shadow-black/30 lg:min-h-[min(760px,calc(100vh-4rem))] lg:grid-cols-[1fr_0.95fr]">
        <aside className="auth-hero relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-10 lg:flex xl:p-14">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-violet-500/15 blur-3xl"
          />

          <div className="relative flex items-center gap-3">
            <div className="auth-brand-icon flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-950/30">
              <Sparkles size={21} />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight">
                AI ChatBot <span className="text-violet-300">Platform</span>
              </p>
              <p className="mt-0.5 text-[10px] tracking-[0.16em] text-slate-400">
                YOUR PERSONAL AI WORKSPACE
              </p>
            </div>
          </div>

          <div className="relative my-12">
            <div className="auth-brand-pill mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3.5 py-2 text-xs font-medium text-violet-300">
              <ShieldCheck size={15} />
              A clearer way to move forward
            </div>
            <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Your ideas deserve{" "}
              <span className="text-violet-300">focused support.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
              Bring your questions, plans, and projects together with
              thoughtful AI specialists built around what you want to achieve.
            </p>

            <ul className="mt-8 space-y-4">
              {highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-center gap-3 text-sm text-slate-300"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                    <Check size={14} />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-xs text-slate-400">
            One workspace for learning, building, and getting things done.
          </p>
        </aside>

        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-14">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </main>
  );
}
