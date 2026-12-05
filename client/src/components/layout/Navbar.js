
"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Sparkles,
  Home,
  Sun,
  Moon,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Shield,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import ProfileAvatar from "@/components/profile/ProfileAvatar";

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const hasMounted = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot
  );

  const lightMode = theme === "light";

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const handleThemeToggle = () => {
    setTheme(lightMode ? "dark" : "light");
  };

  const handleLogout = async () => {
    setLogoutError("");
    setLoggingOut(true);

    try {
      await logout();
      setMenuOpen(false);
      router.push("/login");
    } catch (error) {
      setLogoutError(
        error?.response?.data?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 text-white backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">

        {/* Brand */}
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-900/30">
            <Sparkles size={21} />
          </div>

          <div>
            <h1 className="text-base font-bold tracking-tight sm:text-lg">
              AI ChatBot <span className="text-violet-400">Platform</span>
            </h1>

            <p className="text-[10px] tracking-wider text-slate-500">
              YOUR PERSONAL AI WORKSPACE
            </p>
          </div>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-3">

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={handleThemeToggle}
            title={
              !hasMounted
                ? "Toggle theme"
                : lightMode
                ? "Switch to dark theme"
                : "Switch to light theme"
            }
            aria-label={
              !hasMounted
                ? "Toggle theme"
                : lightMode
                ? "Switch to dark theme"
                : "Switch to light theme"
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-violet-500 hover:text-violet-400"
          >
            {hasMounted && lightMode ? (
              <Moon size={19} />
            ) : (
              <Sun size={19} />
            )}
          </button>

          {/* User Menu */}
          {!hasMounted ? (
            <div
              aria-hidden="true"
              className="h-10 w-10 rounded-xl bg-slate-900/60"
            />
          ) : user ? (
            <div className="relative">

              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 transition hover:border-violet-500/50"
              >
                <ProfileAvatar user={user} size={32} className="text-sm" />

                <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
                  {user.name || "My Account"}
                </span>

                <ChevronDown
                  size={15}
                  className="text-slate-400"
                />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-3 w-60 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-2xl">

                  {/* User Information */}
                  <div className="border-b border-slate-800 px-4 py-4">
                    <p className="truncate text-sm font-semibold text-white">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-400">
                      {user.email}
                    </p>
                  </div>

                  <div className="p-2">
                    {logoutError && (
                      <p
                        role="alert"
                        className="mb-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300"
                      >
                        {logoutError}
                      </p>
                    )}

                    <Link
                      href="/"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      <Home size={17} />
                      Dashboard
                    </Link>

                    {/* Profile */}
                    <Link
                      href="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      <User size={17} />
                      My Profile
                    </Link>

                    {/* Account Settings */}
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      <Settings size={17} />
                      Account Settings
                    </Link>

                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                      >
                        <Shield size={17} />
                        Admin analytics
                      </Link>
                    )}

                    {/* Logout */}
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
                    >
                      <LogOut size={17} />
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>

                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              Sign In
            </Link>
          )}

        </div>
      </nav>
    </header>
  );
}
