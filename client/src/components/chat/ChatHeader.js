"use client";

import Link from "next/link";
import {
  ArrowLeft,
  PanelLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function ChatHeader({
  specialist,
  onToggleSidebar,
}) {
  const name =
    specialist?.name ||
    specialist?.title ||
    "AI Specialist";

  const description =
    specialist?.description ||
    "Your personal AI assistant";

  return (
    <header className="flex h-[76px] shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-950 px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Open conversation history"
          title="Conversation history"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 text-slate-400 transition hover:border-violet-500/40 hover:bg-slate-900 hover:text-violet-300"
        >
          <PanelLeft size={18} />
        </button>

        <Link
          href="/"
          aria-label="Back to dashboard"
          title="Back to dashboard"
          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 text-slate-400 transition hover:border-violet-500/40 hover:bg-slate-900 hover:text-violet-300 sm:flex"
        >
          <ArrowLeft size={18} />
        </Link>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
          <Sparkles size={20} />
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-white sm:text-base">
            {name}
          </h1>
          <p className="truncate text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 lg:flex">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span className="text-xs text-slate-400">Private workspace</span>
        </div>
      </div>
    </header>
  );
}
