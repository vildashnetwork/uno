import { Link } from "@tanstack/react-router";
import { BookOpen, Home, Moon, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "./Logo";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/learn", label: "Learn", icon: BookOpen },
] as const;

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem("circuit-class-theme");
    const on = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", on);
    setDark(on);
  }, []);
  const toggle = () => {
    const on = !dark;
    document.documentElement.classList.toggle("dark", on);
    window.localStorage.setItem("circuit-class-theme", on ? "dark" : "light");
    setDark(on);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-11 items-center justify-center rounded-full border bg-card text-foreground hover:bg-secondary"
    >
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:px-4">
          <Link to="/" className="flex min-w-0 items-center gap-2 rounded-md">
            <Logo className="size-8 shrink-0" />
            <span className="truncate font-display text-lg font-bold">Circuit Class</span>
          </Link>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto md:ml-2">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background md:hidden">
        <ul className="mx-auto flex max-w-lg">
          {NAV.map((n) => (
            <li key={n.to} className="min-w-0 flex-1">
              <Link
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-muted-foreground"
                activeProps={{ className: "text-primary" }}
              >
                <n.icon className="size-5" aria-hidden="true" />
                <span className="truncate">{n.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
