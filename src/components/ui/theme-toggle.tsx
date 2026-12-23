"use client";

/** `label` is only visible on large screens. */
type ThemeToggleProps = { className?: string; label?: string };

export function ThemeToggle({ className = "size-11 hover:bg-surface", label }: ThemeToggleProps) {
  function toggle() {
    const root = document.documentElement;
    const isDark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = isDark ? "light" : "dark";

    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked. The theme still applies until the page is reloaded.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Tema: cambiar entre claro y oscuro"
      className={`flex flex-col items-center justify-center gap-1 rounded-full transition-colors duration-150 ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className={label ? "size-6" : "size-5"} fill="none">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
      </svg>
      {label && <span className="hidden md:block">{label}</span>}
    </button>
  );
}
