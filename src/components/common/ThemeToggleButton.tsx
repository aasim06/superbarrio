import { useTheme } from "@/context/ThemeContext";
import React from "react";
import { Sun, Moon } from "lucide-react";

export const ThemeToggleButton: React.FC<{ minimal?: boolean }> = ({
  minimal = false,
}) => {
  const { toggleTheme, theme } = useTheme();
  const isDark = theme === "dark";

  if (minimal) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#E5E9ED] bg-white text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-emerald-500"
        aria-label="Cambiar tema de color"
        title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      >
        {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E9ED] bg-white text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
      aria-label="Cambiar tema de color"
      title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
    </button>
  );
};
