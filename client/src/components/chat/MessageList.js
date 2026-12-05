
"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  User,
  Copy,
  Check,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";

function CopyButton({ content }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Unable to copy message:", error);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy response"
      aria-label="Copy response"
      className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-800 hover:text-violet-300"
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
    </button>
  );
}

function MessageTimestamp({ date }) {
  if (!date) return null;

  const formattedDate = new Date(date);

  if (Number.isNaN(formattedDate.getTime())) return null;

  return (
    <span className="text-[10px] text-slate-500">
      {formattedDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </span>
  );
}

export default function MessageList({
  messages = [],
  loading = false,
  onFeedback,
  feedbackSavingId = null,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-950 px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-7">
        {messages.length === 0 && !loading && (
          <div className="flex min-h-[min(55vh,32rem)] flex-col items-center justify-center px-4 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 shadow-lg shadow-violet-950/10">
              <Sparkles className="text-violet-400" size={28} />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
              Your conversation starts here
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
              What would you like to explore?
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
              Ask a question, share an idea, or describe a challenge. Your AI
              specialist will help you think it through.
            </p>
          </div>
        )}

        {messages.map((message, index) => {
          const isUser = message.role === "user";

          const content =
            message.content || message.text || "";

          return (
            <div
              key={`${message._id || message.id || "message"}-${index}`}
              className={`flex gap-3 ${
                isUser ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isUser
                    ? "bg-slate-800 text-slate-200"
                    : "bg-violet-600/20 text-violet-400"
                }`}
              >
                {isUser ? <User size={18} /> : <Bot size={19} />}
              </div>

              <div
                className={`min-w-0 max-w-[85%] ${
                  isUser ? "items-end" : "items-start"
                } flex flex-col`}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300">
                    {isUser ? "You" : "AI Assistant"}
                  </span>

                  <MessageTimestamp date={message.createdAt} />
                </div>

                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-7 ${
                    isUser
                      ? "chat-user-message rounded-tr-sm bg-violet-600 text-white"
                      : "rounded-tl-sm border border-slate-800 bg-slate-900 text-slate-200"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap break-words">
                      {content}
                    </p>
                  ) : (
                    <div className="break-words [&_h1]:mb-3 [&_h1]:mt-4 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:font-semibold [&_p]:mb-3 [&_p:last-child]:mb-0 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_strong]:font-semibold [&_strong]:text-white [&_a]:text-violet-400 [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-violet-500 [&_blockquote]:pl-4 [&_blockquote]:text-slate-400 [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-slate-700 [&_th]:bg-slate-800 [&_th]:p-2 [&_td]:border [&_td]:border-slate-700 [&_td]:p-2 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-950 [&_pre]:p-4 [&_code]:rounded [&_code]:bg-slate-800 [&_code]:px-1 [&_code]:py-0.5 [&_pre_code]:bg-transparent [&_pre_code]:p-0">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                {!isUser && content && (
                  <div className="mt-1 flex items-center gap-1">
                    <CopyButton content={content} />
                    {message._id && !String(message._id).startsWith("temp-") && (
                      <>
                        <button
                          type="button"
                          onClick={() => onFeedback?.(message._id, "positive")}
                          disabled={feedbackSavingId === message._id}
                          aria-label="This response was helpful"
                          aria-pressed={message.feedback?.rating === "positive"}
                          title="This response was helpful"
                          className={`rounded-lg p-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 disabled:opacity-50 ${
                            message.feedback?.rating === "positive"
                              ? "text-violet-400"
                              : "text-slate-500 hover:bg-slate-800 hover:text-violet-300"
                          }`}
                        >
                          <ThumbsUp size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onFeedback?.(message._id, "negative")}
                          disabled={feedbackSavingId === message._id}
                          aria-label="This response was not helpful"
                          aria-pressed={message.feedback?.rating === "negative"}
                          title="This response was not helpful"
                          className={`rounded-lg p-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 disabled:opacity-50 ${
                            message.feedback?.rating === "negative"
                              ? "text-violet-400"
                              : "text-slate-500 hover:bg-slate-800 hover:text-violet-300"
                          }`}
                        >
                          <ThumbsDown size={15} />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/20 text-violet-400">
              <Bot size={19} />
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3">
              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:300ms]" />
              <span className="ml-1 text-xs text-slate-400">
                AI is thinking...
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
