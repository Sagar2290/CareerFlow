import { Link } from "@tanstack/react-router"
import BetterAuthHeader from "../integrations/better-auth/header-user.tsx"
import ThemeToggle from "./ThemeToggle"

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 px-4 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl flex-row items-center justify-between py-3.5 sm:py-4">
        <h2 className="m-0 shrink-0 text-base font-bold tracking-tight">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-foreground no-underline shadow-xs transition-colors hover:bg-accent/50"
          >
            <span className="h-2 w-2 rounded-full bg-linear-to-r from-primary to-chart-2 animate-pulse" />
            <span className="font-semibold tracking-tight">CareerFlow</span>
          </Link>
        </h2>

        <div className="flex items-center gap-2">
          <BetterAuthHeader />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
