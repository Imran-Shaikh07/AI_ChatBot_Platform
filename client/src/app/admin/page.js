"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bot,
  Clock3,
  MessageSquare,
  MessagesSquare,
  RefreshCw,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  UserPlus,
  Users,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { getAdminAnalytics } from "@/services/adminAnalyticsService";

const panelClassName =
  "rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-xl shadow-black/[0.03] sm:p-6";

const formatNumber = (value) => Number(value || 0).toLocaleString();

const formatDuration = (value) => {
  if (!Number.isFinite(value)) return "—";
  if (value < 1000) return `${Math.round(value)} ms`;
  return `${(value / 1000).toFixed(1)} s`;
};

const getDateLabel = (date) => `${date.slice(5, 7)}/${date.slice(8, 10)}`;

const formatSpecialist = (specialist) =>
  specialist.charAt(0).toUpperCase() + specialist.slice(1);

function MetricCard({ label, value, detail, icon: Icon }) {
  return (
    <article className={panelClassName}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{detail}</p>
        </div>
        <span className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
          <Icon size={19} />
        </span>
      </div>
    </article>
  );
}

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (loading || user?.role !== "admin") return undefined;

    let cancelled = false;

    const loadAnalytics = async () => {
      setLoadingAnalytics(true);
      setError("");

      try {
        const result = await getAdminAnalytics();
        if (!cancelled) setAnalytics(result);
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError?.response?.data?.message ||
              "Unable to load admin analytics."
          );
        }
      } finally {
        if (!cancelled) setLoadingAnalytics(false);
      }
    };

    loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, [loading, user, refreshKey]);

  if (loading) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-950 text-slate-300">
        Loading account...
      </main>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4 bg-slate-950 px-5 text-center text-white">
        <BarChart3 size={32} className="text-violet-400" />
        <h1 className="text-2xl font-bold">Admin access required</h1>
        <p className="max-w-md text-sm text-slate-400">
          This dashboard is available only to authorized administrators.
        </p>
        <Link
          href="/"
          className="dashboard-cta rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
        >
          Return to dashboard
        </Link>
      </main>
    );
  }

  const dailyActivity = analytics?.engagement.dailyActivity || [];
  const maximumDailyActivity = Math.max(
    1,
    ...dailyActivity.map((day) =>
      Math.max(day.userMessages, day.conversations, day.newUsers)
    )
  );
  const specialistUsage = analytics?.engagement.specialistUsage || [];
  const maximumSpecialistUsage = Math.max(
    1,
    ...specialistUsage.map((item) => item.count)
  );
  const feedbackTotal =
    (analytics?.feedback.positive || 0) +
    (analytics?.feedback.negative || 0);
  const positiveFeedbackRate = feedbackTotal
    ? Math.round((analytics.feedback.positive / feedbackTotal) * 100)
    : 0;

  const activityCards = [
    {
      label: "Total users",
      value: formatNumber(analytics?.users.total),
      detail: `${formatNumber(analytics?.users.enabled)} enabled accounts`,
      icon: Users,
    },
    {
      label: "Active users · 7 days",
      value: formatNumber(analytics?.users.activeLast7Days),
      detail: "Sent at least one message",
      icon: Activity,
    },
    {
      label: "New users · 7 days",
      value: formatNumber(analytics?.users.newLast7Days),
      detail: "Accounts created this week",
      icon: UserPlus,
    },
    {
      label: "Conversations · all time",
      value: formatNumber(analytics?.conversations),
      detail: `${formatNumber(analytics?.engagement.conversationsLast7Days)} created this week`,
      icon: MessagesSquare,
    },
    {
      label: "Messages · all time",
      value: formatNumber(analytics?.messages),
      detail: `${formatNumber(analytics?.engagement.userMessagesLast7Days)} user messages this week`,
      icon: MessageSquare,
    },
  ];

  const performanceCards = [
    {
      label: "Average response time",
      value: formatDuration(analytics?.performance.averageResponseTimeMs),
      detail: "Time to complete an AI reply",
      icon: Clock3,
    },
    {
      label: "Average first response",
      value: formatDuration(
        analytics?.performance.averageFirstChunkLatencyMs
      ),
      detail: "Time until the first reply chunk",
      icon: Activity,
    },
    {
      label: "Measured AI replies",
      value: formatNumber(analytics?.performance.measuredResponses),
      detail: "Successful replies recorded",
      icon: Bot,
    },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-950 px-5 py-8 text-white sm:px-8 sm:py-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-violet-300"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <header className="dashboard-hero relative isolate mb-8 overflow-hidden rounded-[2rem] border border-violet-400/15 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 px-6 py-8 shadow-2xl shadow-black/20 sm:px-10 sm:py-10">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full bg-violet-500/15 blur-3xl"
          />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3.5 py-2 text-xs font-medium tracking-wide text-violet-300">
                <ShieldCheck size={15} />
                ADMIN WORKSPACE
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Platform analytics
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                Monitor user activity, engagement, and chatbot response
                performance from one place.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">
                Last 7 days · UTC
              </span>
              <button
                type="button"
                onClick={() => setRefreshKey((current) => current + 1)}
                disabled={loadingAnalytics}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-violet-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={loadingAnalytics ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </p>
        )}

        {loadingAnalytics && !analytics ? (
          <p className="text-sm text-slate-400" role="status">
            Loading analytics...
          </p>
        ) : analytics ? (
          <div className="space-y-8">
            <section
              aria-label="User activity overview"
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
            >
              {activityCards.map((card) => (
                <MetricCard key={card.label} {...card} />
              ))}
            </section>

            <section>
              <div className="mb-4">
                <h2 className="text-xl font-semibold">Chatbot performance</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Response timings are recorded for successful AI replies
                  generated after performance tracking was added.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {performanceCards.map((card) => (
                  <MetricCard key={card.label} {...card} />
                ))}
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)]">
              <article className={panelClassName}>
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Engagement over time
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Daily user messages, new conversations, and sign-ups.
                    </p>
                  </div>
                  {loadingAnalytics && (
                    <span
                      role="status"
                      className="text-xs text-violet-300"
                    >
                      Updating
                    </span>
                  )}
                </div>

                <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-violet-500" />
                    User messages
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
                    Conversations
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                    New users
                  </span>
                </div>

                {dailyActivity.length > 0 ? (
                  <div
                    role="img"
                    aria-label="Seven-day user message, conversation, and sign-up activity chart"
                    className="grid h-48 grid-cols-7 gap-2 border-b border-slate-800 pb-3 sm:gap-4"
                  >
                    {dailyActivity.map((day) => {
                      const bars = [
                        {
                          key: "messages",
                          value: day.userMessages,
                          color: "bg-violet-500",
                        },
                        {
                          key: "conversations",
                          value: day.conversations,
                          color: "bg-sky-400",
                        },
                        {
                          key: "new-users",
                          value: day.newUsers,
                          color: "bg-emerald-400",
                        },
                      ];

                      return (
                        <div
                          key={day.date}
                          className="flex min-w-0 flex-col items-center justify-end gap-2"
                          title={`${getDateLabel(day.date)}: ${day.userMessages} user messages, ${day.conversations} conversations, ${day.newUsers} new users`}
                        >
                          <div className="flex h-36 w-full items-end justify-center gap-1">
                            {bars.map((bar) => (
                              <span
                                key={bar.key}
                                className={`w-full max-w-4 rounded-t-sm ${bar.color}`}
                                style={{
                                  height: bar.value
                                    ? `${Math.max(
                                        6,
                                        (bar.value / maximumDailyActivity) *
                                          100
                                      )}%`
                                    : "2px",
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-slate-500 sm:text-xs">
                            {getDateLabel(day.date)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-12 text-center text-sm text-slate-400">
                    No activity has been recorded in this period.
                  </p>
                )}
              </article>

              <article className={panelClassName}>
                <div className="mb-5">
                  <h2 className="text-lg font-semibold">User engagement</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Feedback totals (all time) and specialist usage (last 7
                    days).
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm text-slate-300">
                        <ThumbsUp size={16} className="text-emerald-400" />
                        Positive feedback
                      </span>
                      <span className="text-sm font-semibold">
                        {formatNumber(analytics.feedback.positive)}
                      </span>
                    </div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm text-slate-300">
                        <ThumbsDown size={16} className="text-rose-400" />
                        Negative feedback
                      </span>
                      <span className="text-sm font-semibold">
                        {formatNumber(analytics.feedback.negative)}
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-rose-400/20"
                      aria-label={`${positiveFeedbackRate}% positive feedback`}
                    >
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: `${positiveFeedbackRate}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {positiveFeedbackRate}% positive · all time
                    </p>
                  </div>

                  <div className="border-t border-slate-800 pt-5">
                    <h3 className="mb-3 text-sm font-medium text-slate-200">
                      Conversations by specialist
                    </h3>
                    {specialistUsage.length ? (
                      <div className="space-y-3">
                        {specialistUsage.map((item) => (
                          <div key={item.specialist}>
                            <div className="mb-1.5 flex justify-between text-xs">
                              <span className="text-slate-400">
                                {formatSpecialist(item.specialist)}
                              </span>
                              <span className="text-slate-300">
                                {formatNumber(item.count)}
                              </span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-violet-500"
                                style={{
                                  width: `${(item.count / maximumSpecialistUsage) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No conversations in this period.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            </section>

            <p className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={14} />
              Aggregated platform metrics only; personal messages are not
              displayed.
              {analytics.generatedAt && (
                <span className="ml-auto hidden sm:inline">
                  Snapshot updated{" "}
                  {new Date(analytics.generatedAt).toISOString().slice(11, 16)}{" "}
                  UTC
                </span>
              )}
            </p>
          </div>
        ) : !error ? (
          <p className="text-sm text-slate-400" role="status">
            Analytics are not available.
          </p>
        ) : null}
      </div>
    </main>
  );
}
