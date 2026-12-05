"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Check,
  GraduationCap,
  Loader2,
  MessageSquare,
  Monitor,
  Moon,
  Palette,
  Save,
  Sparkles,
  Sun,
} from "lucide-react";

import {
  getPreferences,
  updatePreferences,
} from "@/services/preferenceService";
import { useTheme } from "@/context/ThemeContext";

const defaultPreferences = {
  theme: "dark",
  assistantName: "AI Assistant",
  preferredSpecialist: "coding",
  responseStyle: "friendly",
};

const themeOptions = [
  {
    label: "Light",
    value: "light",
    description: "Bright and clear",
    icon: Sun,
  },
  {
    label: "Dark",
    value: "dark",
    description: "Easy on the eyes",
    icon: Moon,
  },
  {
    label: "System",
    value: "system",
    description: "Follow your device",
    icon: Monitor,
  },
];

const specialistOptions = [
  ["finance", "Finance"],
  ["career", "Career"],
  ["coding", "Coding"],
  ["study", "Study"],
  ["health", "Health"],
  ["business", "Business"],
  ["writing", "Writing"],
  ["travel", "Travel"],
];

const responseOptions = [
  {
    value: "friendly",
    title: "Friendly",
    description: "Warm and conversational",
  },
  {
    value: "professional",
    title: "Professional",
    description: "Clear and structured",
  },
  {
    value: "concise",
    title: "Concise",
    description: "Short and direct",
  },
];

const cardClassName =
  "rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-xl shadow-black/[0.03] sm:p-6";
const inputClassName =
  "w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400";

export default function SettingsPage() {
  const { setTheme } = useTheme();
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPreferences = async () => {
      try {
        const data = await getPreferences();

        if (active) {
          setPreferences({
            ...defaultPreferences,
            ...data,
          });
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError.response?.data?.message ||
              "Unable to load your settings."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPreferences();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (field, value) => {
    setPreferences((previous) => ({
      ...previous,
      [field]: value,
    }));
    setMessage("");
    setError("");
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await updatePreferences(preferences);
      const savedPreferences = {
        ...defaultPreferences,
        ...response.preferences,
      };

      setPreferences(savedPreferences);
      setTheme(savedPreferences.theme);
      setMessage("Your settings have been saved.");
    } catch (saveError) {
      setError(
        saveError.response?.data?.message ||
          "Unable to save your settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center gap-3 bg-slate-950 text-slate-300">
        <Loader2 className="animate-spin text-violet-400" size={20} />
        Loading your settings...
      </main>
    );
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col bg-slate-950 px-5 py-8 text-white sm:px-8 sm:py-10 lg:px-12">
      <div className="mx-auto w-full max-w-7xl">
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
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3.5 py-2 text-xs font-medium tracking-wide text-violet-300">
                <Sparkles size={15} />
                YOUR WORKSPACE
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Workspace settings
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Shape the look and feel of your AI workspace, from your default
                specialist to the way answers are written.
              </p>
            </div>

            <aside className="dashboard-summary rounded-2xl border border-white/10 bg-slate-950/45 p-5 backdrop-blur">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/15 p-2.5 text-violet-300">
                  <Palette size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold">Made for your workflow</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Your preferences stay with your account.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </header>

        <form onSubmit={handleSave} className="space-y-6">
          <section className={cardClassName}>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
                <Bot size={20} />
              </div>
              <div>
                <h2 className="font-semibold">Assistant name</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Give your assistant a name that feels right to you.
                </p>
              </div>
            </div>

            <label
              htmlFor="assistant-name"
              className="block text-sm font-medium text-slate-300"
            >
              Display name
              <input
                id="assistant-name"
                type="text"
                maxLength={30}
                value={preferences.assistantName}
                onChange={(event) =>
                  handleChange("assistantName", event.target.value)
                }
                placeholder="Enter assistant name"
                className={`${inputClassName} mt-2`}
              />
            </label>
          </section>

          <section className={cardClassName}>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
                <Palette size={20} />
              </div>
              <div>
                <h2 className="font-semibold">Appearance</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Choose the theme you want to use across the workspace.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {themeOptions.map((option) => {
                const Icon = option.icon;
                const selected = preferences.theme === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleChange("theme", option.value)}
                    className={`rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-violet-400 bg-violet-500/10"
                        : "border-slate-700 bg-slate-950 hover:border-slate-500"
                    }`}
                  >
                    <span className="flex items-center justify-between">
                      <span
                        className={`rounded-lg p-2 ${
                          selected
                            ? "bg-violet-500/15 text-violet-300"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        <Icon size={18} />
                      </span>
                      {selected && (
                        <Check
                          size={17}
                          className="text-violet-300"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="mt-4 block text-sm font-semibold">
                      {option.label}
                    </span>
                    <span className="mt-1 block text-xs text-slate-400">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className={cardClassName}>
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h2 className="font-semibold">Preferred specialist</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Choose the assistant that opens by default.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {specialistOptions.map(([value, label]) => {
                  const selected =
                    preferences.preferredSpecialist === value;

                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        handleChange("preferredSpecialist", value)
                      }
                      className={`flex min-h-11 items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition ${
                        selected
                          ? "border-violet-400 bg-violet-500/10 text-violet-300"
                          : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {label}
                      {selected && (
                        <Check size={16} aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className={cardClassName}>
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h2 className="font-semibold">Response style</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Set the tone for your assistant&apos;s replies.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {responseOptions.map((option) => {
                  const selected =
                    preferences.responseStyle === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        handleChange("responseStyle", option.value)
                      }
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                        selected
                          ? "border-violet-400 bg-violet-500/10"
                          : "border-slate-700 bg-slate-950 hover:border-slate-500"
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-medium">
                          {option.title}
                        </span>
                        <span className="mt-1 block text-xs text-slate-400">
                          {option.description}
                        </span>
                      </span>
                      {selected && (
                        <Check
                          size={17}
                          className="shrink-0 text-violet-300"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {(message || error) && (
            <p
              role={error ? "alert" : "status"}
              className={`rounded-xl border px-4 py-3 text-sm ${
                error
                  ? "border-red-500/30 bg-red-500/10 text-red-400"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              }`}
            >
              {error || message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Changes are applied after you save your settings.
            </p>
            <button
              type="submit"
              disabled={saving}
              className="settings-primary-action inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving settings..." : "Save settings"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
