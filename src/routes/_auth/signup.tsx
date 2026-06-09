import { SignupForm } from "@/components/signup-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_auth/signup")({
  component: SignupView,
})

function SignupView() {
  return (
    <div
      className="flex min-h-[80vh] w-full flex-col items-center justify-center bg-background p-6 md:p-10"
      style={{
        backgroundImage: `
          radial-gradient(circle at 35% 35%, color-mix(in oklch, var(--primary) 6%, transparent), transparent 45%),
          radial-gradient(circle at 65% 65%, color-mix(in oklch, var(--chart-2) 6%, transparent), transparent 45%)
        `
      }}
    >

      <div className="w-full max-w-sm">
        {/* Brand header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground shadow-xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-linear-to-r from-primary to-chart-2" />
            CareerFlow
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
            Create account
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Start tracking, analyzing and optimizing your job hunt
          </p>
        </div>

        <SignupForm />
      </div>
    </div>
  )
}
