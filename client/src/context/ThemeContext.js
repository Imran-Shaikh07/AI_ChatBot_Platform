
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

import { useAuth } from "@/context/AuthContext";
import { getPreferences } from "@/services/preferenceService";

const ThemeContext = createContext(null);
const themeStorageKey = "ai-chat-theme";
const themeOptions = ["light", "dark", "system"];
const themeSubscribers = new Set();

const subscribeToTheme = (subscriber) => {
  themeSubscribers.add(subscriber);
  window.addEventListener("storage", subscriber);

  return () => {
    themeSubscribers.delete(subscriber);
    window.removeEventListener("storage", subscriber);
  };
};

const getThemeSnapshot = () => {
  const savedTheme = window.localStorage.getItem(themeStorageKey);
  return themeOptions.includes(savedTheme) ? savedTheme : "dark";
};

// Keep server rendering and the browser's first render on the same theme.
const getServerThemeSnapshot = () => "dark";

const saveTheme = (theme) => {
  window.localStorage.setItem(themeStorageKey, theme);
  themeSubscribers.forEach((subscriber) => subscriber());
};

export function ThemeProvider({ children }) {
  const { user, loading: authLoading } = useAuth();

  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;

    const loadUserTheme = async () => {
      try {
        const preferences = await getPreferences();

        if (
          active &&
          themeOptions.includes(preferences?.theme)
        ) {
          saveTheme(preferences.theme);
        }
      } catch (error) {
        console.error("Unable to load saved theme:", error);
      }
    };

    loadUserTheme();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = () => {
      const systemPrefersLight = window.matchMedia(
        "(prefers-color-scheme: light)"
      ).matches;

      const effectiveTheme =
        theme === "system"
          ? systemPrefersLight
            ? "light"
            : "dark"
          : theme;

      root.dataset.theme = effectiveTheme;
    };

    applyTheme();

    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: light)"
    );

    if (theme === "system") {
      mediaQuery.addEventListener("change", applyTheme);
    }

    return () => {
      mediaQuery.removeEventListener("change", applyTheme);
    };
  }, [theme]);

  const changeTheme = (newTheme) => {
    if (!themeOptions.includes(newTheme)) return;
    saveTheme(newTheme);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme: changeTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
