"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock3,
  Home,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

export default function ChatSidebar({
  conversations = [],
  onNewChat,
  onDeleteConversation,
  onClose,
  specialistId,
}) {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return conversations;

    return conversations.filter((conversation) =>
      (conversation.title || "New Conversation")
        .toLowerCase()
        .includes(query)
    );
  }, [conversations, searchQuery]);

  return (
    <aside className="flex h-full w-full shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-white md:w-[290px]">
      <div className="border-b border-slate-800 p-4 sm:p-5">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
              <MessageSquare size={19} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Your workspace</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Conversation history
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close conversation history"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white md:hidden"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="chat-primary-action flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:bg-violet-500"
        >
          <Plus size={18} />
          New conversation
        </button>
      </div>

      <div className="p-4 pb-3">
        <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-3 transition focus-within:border-violet-500/60 focus-within:ring-2 focus-within:ring-violet-500/10">
          <Search size={16} className="shrink-0 text-slate-500" />
          <span className="sr-only">Search conversations</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search conversations"
            className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <div className="mb-3 flex items-center justify-between px-2 pt-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Recent conversations
          </p>
          <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-400">
            {filteredConversations.length}
          </span>
        </div>

        {filteredConversations.length === 0 ? (
          <div className="mx-1 rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-slate-500">
              {searchQuery ? <Search size={18} /> : <Clock3 size={18} />}
            </div>
            <p className="text-sm font-medium text-slate-300">
              {searchQuery
                ? "No matching conversations"
                : "Nothing here yet"}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {searchQuery
                ? "Try another search term."
                : "Start a conversation and it will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredConversations.map((conversation) => {
              const active =
                pathname === `/chat/${specialistId}/${conversation._id}`;

              return (
                <div
                  key={conversation._id}
                  className={`group flex items-center gap-1 rounded-xl border px-2 py-1 transition ${
                    active
                      ? "border-violet-500/20 bg-violet-500/10 text-violet-300"
                      : "border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-900 hover:text-slate-100"
                  }`}
                >
                  <Link
                    href={`/chat/${specialistId}/${conversation._id}`}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 px-2"
                  >
                    <MessageSquare
                      size={15}
                      className="shrink-0 opacity-80"
                    />
                    <span className="truncate text-sm">
                      {conversation.title || "New Conversation"}
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      onDeleteConversation?.(conversation._id)
                    }
                    aria-label={`Delete ${conversation.title || "conversation"}`}
                    title="Delete conversation"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-1 border-t border-slate-800 p-2 md:flex md:flex-col md:p-3">
        <Link
          href="/"
          onClick={onClose}
          className="flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm"
        >
          <Home size={16} />
          Dashboard
        </Link>
        <Link
          href="/profile"
          onClick={onClose}
          className="flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm"
        >
          <UserRound size={16} />
          Profile
        </Link>
        <Link
          href="/settings"
          onClick={onClose}
          className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-medium transition md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm ${
            pathname === "/settings"
              ? "bg-violet-500/10 text-violet-300"
              : "text-slate-400 hover:bg-slate-900 hover:text-white"
          }`}
        >
          <Settings size={16} />
          Settings
        </Link>
      </div>
    </aside>
  );
}
