"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AuthLayout from "@/components/auth/AuthLayout";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      router.push("/");
    } catch (loginError) {
      setError(
        loginError.response?.data?.message ||
          "We couldn't sign you in. Check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="mb-7 flex items-center gap-3 lg:hidden">
        <div className="auth-brand-icon flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
          <Sparkles size={20} />
        </div>
        <p className="font-bold tracking-tight">
          AI ChatBot <span className="text-violet-400">Platform</span>
        </p>
      </div>

      <header className="mb-8">
        <p className="text-sm font-semibold text-violet-400">Welcome back</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Sign in to your account
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Continue to your personal AI workspace.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Email address
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/10">
            <Mail size={18} className="shrink-0 text-slate-500" />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              maxLength={100}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="min-w-0 w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Password
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/10">
            <LockKeyhole size={18} className="shrink-0 text-slate-500" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="min-w-0 w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="shrink-0 rounded-md p-1 text-slate-500 transition hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="auth-field-error rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !email || !password}
          className="auth-primary-action flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 size={18} className="animate-spin" />}
          {submitting ? "Signing you in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-7 border-t border-slate-800 pt-6">
        <p className="text-center text-sm text-slate-400">
          New to AI ChatBot Platform?{" "}
          <Link
            href="/register"
            className="font-semibold text-violet-400 transition hover:text-violet-300"
          >
            Create an account
          </Link>
        </p>
        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck size={14} className="text-emerald-400" />
          Your account is protected with secure sign-in.
        </p>
      </div>
    </AuthLayout>
  );
}
