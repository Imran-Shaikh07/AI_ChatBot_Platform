"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AuthLayout from "@/components/auth/AuthLayout";

const passwordRequirements = [
  {
    label: "At least 8 characters",
    errorLabel: "at least 8 characters",
    meets: (value) => value.length >= 8,
  },
  {
    label: "Uppercase letter",
    errorLabel: "one uppercase letter",
    meets: (value) => /[A-Z]/.test(value),
  },
  {
    label: "Lowercase letter",
    errorLabel: "one lowercase letter",
    meets: (value) => /[a-z]/.test(value),
  },
  {
    label: "Number",
    errorLabel: "one number",
    meets: (value) => /\d/.test(value),
  },
  {
    label: "Special character",
    errorLabel: "one special character",
    meets: (value) => /[^A-Za-z0-9\s]/.test(value),
  },
];

const validateField = (field, value) => {
  if (field === "name") {
    const trimmedName = value.trim();

    if (!trimmedName) {
      return "Please enter your name.";
    }

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      return "Your name must be between 2 and 50 characters.";
    }

    if (!/^[\p{L}]+(?: +[\p{L}]+)*$/u.test(trimmedName)) {
      return "Use letters and spaces only.";
    }
  }

  if (field === "email") {
    const trimmedEmail = value.trim();

    if (!trimmedEmail) {
      return "Please enter your email address.";
    }

    if (
      trimmedEmail.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      return "Enter a valid email address, such as name@example.com.";
    }
  }

  if (field === "password") {
    if (!value) {
      return "Please create a password.";
    }

    const missingRequirements = passwordRequirements
      .filter((requirement) => !requirement.meets(value))
      .map((requirement) => requirement.errorLabel);

    if (missingRequirements.length > 0) {
      return `Password must include ${missingRequirements.join(", ")}.`;
    }
  }

  return "";
};

const getRegistrationErrors = ({ name, email, password }) => ({
  name: validateField("name", name),
  email: validateField("email", email),
  password: validateField("password", password),
});

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFieldChange = (field, value, setValue) => {
    setValue(value);
    setFormError("");

    if (touched[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateField(field, value),
      }));
    }
  };

  const handleFieldBlur = (field, value) => {
    setTouched((previous) => ({
      ...previous,
      [field]: true,
    }));
    setErrors((previous) => ({
      ...previous,
      [field]: validateField(field, value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = getRegistrationErrors({ name, email, password });
    setErrors(nextErrors);
    setTouched({ name: true, email: true, password: true });

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setSubmitting(true);

    try {
      await register(
        name.trim().replace(/ +/g, " "),
        email.trim(),
        password
      );
      router.push("/");
    } catch (registrationError) {
      setFormError(
        registrationError.response?.data?.message ||
          "We couldn't create your account. Please try again."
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

      <header className="mb-7">
        <p className="text-sm font-semibold text-violet-400">Get started</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Create your account
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Set up your workspace and get focused help for what matters to you.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Full name
          </label>
          <div
            className={`flex items-center gap-3 rounded-xl border bg-slate-950 px-4 transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/10 ${
              errors.name ? "border-red-500/70" : "border-slate-700"
            }`}
          >
            <UserRound size={18} className="shrink-0 text-slate-500" />
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={50}
              value={name}
              onChange={(event) =>
                handleFieldChange("name", event.target.value, setName)
              }
              onBlur={() => handleFieldBlur("name", name)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              placeholder="Your full name"
              className="min-w-0 w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
          {errors.name && (
            <p
              id="register-name-error"
              className="auth-field-error mt-1.5 text-xs text-red-400"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Email address
          </label>
          <div
            className={`flex items-center gap-3 rounded-xl border bg-slate-950 px-4 transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/10 ${
              errors.email ? "border-red-500/70" : "border-slate-700"
            }`}
          >
            <Mail size={18} className="shrink-0 text-slate-500" />
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              maxLength={100}
              value={email}
              onChange={(event) =>
                handleFieldChange("email", event.target.value, setEmail)
              }
              onBlur={() => handleFieldBlur("email", email)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
              placeholder="you@example.com"
              className="min-w-0 w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
          {errors.email && (
            <p
              id="register-email-error"
              className="auth-field-error mt-1.5 text-xs text-red-400"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Password
          </label>
          <div
            className={`flex items-center gap-3 rounded-xl border bg-slate-950 px-4 transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/10 ${
              errors.password ? "border-red-500/70" : "border-slate-700"
            }`}
          >
            <LockKeyhole size={18} className="shrink-0 text-slate-500" />
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) =>
                handleFieldChange("password", event.target.value, setPassword)
              }
              onBlur={() => handleFieldBlur("password", password)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password
                  ? "register-password-error password-requirements"
                  : "password-requirements"
              }
              placeholder="Create a strong password"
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
          {errors.password && (
            <p
              id="register-password-error"
              className="auth-field-error mt-1.5 text-xs text-red-400"
            >
              {errors.password}
            </p>
          )}

          <ul
            id="password-requirements"
            aria-label="Password requirements"
            className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2"
          >
            {passwordRequirements.map((requirement) => {
              const meetsRequirement = requirement.meets(password);

              return (
                <li
                  key={requirement.label}
                  className={`flex items-center gap-1.5 text-[11px] ${
                    meetsRequirement ? "text-emerald-400" : "text-slate-500"
                  }`}
                >
                  {meetsRequirement ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    <Circle size={11} aria-hidden="true" />
                  )}
                  {requirement.label}
                </li>
              );
            })}
          </ul>
        </div>

        {formError && (
          <p
            role="alert"
            className="auth-field-error rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="auth-primary-action flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 size={18} className="animate-spin" />}
          {submitting ? "Creating your account..." : "Create account"}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-800 pt-5">
        <p className="text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-violet-400 transition hover:text-violet-300"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
