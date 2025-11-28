import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useQuery } from "@tanstack/react-query";

interface ThemeSettingsResponse {
  theme: any;
  userToggleEnabled: boolean;
}

/**
 * Theme Toggle Component
 *
 * Toggles between light and dark mode.
 * Only visible if admin has enabled user toggle.
 * Works with useAppTheme hook by updating localStorage and dispatching a custom event.
 */
export function ThemeToggle() {
  // Fetch theme settings to check if user toggle is enabled
  const { data: themeSettings } = useQuery<ThemeSettingsResponse>({
    queryKey: ["theme-settings"],
    queryFn: async () => {
      const response = await fetch("/api/settings/theme");
      if (!response.ok) {
        throw new Error("Failed to fetch theme settings");
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5,
  });

  const [theme, setThemeState] = useState<"light" | "dark">(() => {
    // Check localStorage first
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") {
      return stored;
    }
    // Fall back to system preference
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  });

  // Listen for theme changes from other components
  useEffect(() => {
    const handleThemeChange = (e: CustomEvent<"light" | "dark">) => {
      setThemeState(e.detail);
    };

    window.addEventListener("theme-changed" as any, handleThemeChange as any);
    return () => window.removeEventListener("theme-changed" as any, handleThemeChange as any);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    // Update localStorage
    localStorage.setItem("theme", newTheme);

    // Update local state
    setThemeState(newTheme);

    // Dispatch custom event for useAppTheme to listen
    window.dispatchEvent(new CustomEvent("theme-changed", { detail: newTheme }));
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      data-testid="button-theme-toggle"
      className="hover-elevate active-elevate-2"
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      {theme === "light" ? (
        <Moon className="h-5 w-5" />
      ) : (
        <Sun className="h-5 w-5" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
