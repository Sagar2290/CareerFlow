import { Link, createFileRoute, redirect } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Sparkles,
  Calendar,
  TrendingUp,
  Building2,
  MapPin,
  Clock,
  Briefcase,
  ChevronRight,
  ShieldCheck,
  Zap,
} from "lucide-react"
import { getSession } from "@/server/functions/auth"

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const session = await getSession()

    console.log("session", session)

    if (session?.user) {
      throw redirect({
        to: "/dashboard"
      })
    }

    return

  },
  component: App
})

function App() {
  return (
    <main
      className="min-h-screen overflow-hidden bg-background"
      style={{
        backgroundImage: `
          radial-gradient(circle at 0% 0%, color-mix(in oklch, var(--primary) 8%, transparent), transparent 50%),
          radial-gradient(circle at 100% 100%, color-mix(in oklch, var(--chart-2) 8%, transparent), transparent 50%)
        `
      }}
    >

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-12 text-center sm:pt-24 sm:pb-16">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-muted/50 px-4 py-1.5 text-xs font-semibold text-muted-foreground ring-1 ring-foreground/5 shadow-xs backdrop-blur-xs">
          <Zap className="h-3.5 w-3.5 text-primary animate-pulse" />
          <span>Supercharging Job Applications with AI & Automation</span>
        </div>

        <h1 className="mt-8 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl md:text-7xl">
          Your job search,{" "}
          <span className="bg-linear-to-r from-primary to-chart-2 bg-clip-text text-transparent">
            organized & optimized.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-xl">
          Meticulously track applications, auto-tailor your resume with AI, and prepare for interviews—all in one gorgeous, integrated command center.
          Step away from disorganized spreadsheets.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button size="lg" className="w-full sm:w-auto font-semibold" nativeButton={false} render={<Link to="/signup">Get Started for Free</Link>} />
          <Button size="lg" variant="outline" className="w-full sm:w-auto font-semibold gap-2" nativeButton={false} render={<Link to="/login">Log In <ChevronRight className="h-4 w-4" /></Link>} />
        </div>
      </section>

      {/* High-Fidelity Glassmorphic Dashboard Preview */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="relative rounded-3xl border border-border bg-card/40 p-4 shadow-2xl backdrop-blur-md dark:bg-card/20 md:p-6">
          <div className="absolute -top-3 left-6 flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Live Command Center Demo</span>
          </div>

          {/* Simulated Kanban Columns */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {/* Wishlist Column */}
            <div className="flex flex-col gap-3 rounded-2xl bg-muted/20 p-3.5 ring-1 ring-foreground/5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Wishlist</span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">2</span>
              </div>

              <div className="group rounded-xl border border-border bg-card p-3 shadow-xs hover:border-primary/30 transition-all duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Stripe</h4>
                      <p className="text-[10px] text-muted-foreground">Frontend Engineer</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">$160k - $200k</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[9px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> San Francisco</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> Added 2d ago</span>
                </div>
              </div>

              <div className="group rounded-xl border border-border bg-card p-3 shadow-xs hover:border-primary/30 transition-all duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-500/10 text-pink-500">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Vercel</h4>
                      <p className="text-[10px] text-muted-foreground">Developer Advocate</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">$150k - $185k</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[9px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> Remote</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> Added 4d ago</span>
                </div>
              </div>
            </div>

            {/* Applied Column */}
            <div className="flex flex-col gap-3 rounded-2xl bg-muted/20 p-3.5 ring-1 ring-foreground/5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Applied</span>
                <span className="rounded-full bg-chart-1/10 px-2 py-0.5 text-[10px] font-semibold text-chart-1">1</span>
              </div>

              <div className="group rounded-xl border border-border bg-card p-3 shadow-xs hover:border-chart-1/30 transition-all duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Airbnb</h4>
                      <p className="text-[10px] text-muted-foreground">Senior Product Designer</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">$170k - $210k</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[9px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> Los Angeles</span>
                  <span className="inline-flex items-center gap-1 text-chart-1 font-semibold">Applied 1d ago</span>
                </div>
              </div>
            </div>

            {/* Interviewing Column */}
            <div className="flex flex-col gap-3 rounded-2xl bg-muted/20 p-3.5 ring-1 ring-foreground/5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Interviewing</span>
                <span className="rounded-full bg-chart-2/10 px-2 py-0.5 text-[10px] font-semibold text-chart-2">1</span>
              </div>

              <div className="group rounded-xl border border-border bg-card p-3 shadow-xs ring-1 ring-chart-2/30 hover:border-chart-2/50 transition-all duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">OpenAI</h4>
                      <p className="text-[10px] text-muted-foreground">Research Engineer</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">$240k - $320k</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[9px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> San Francisco</span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold dark:text-emerald-400">Technical Round today</span>
                </div>
              </div>
            </div>

            {/* Offers Column */}
            <div className="flex flex-col gap-3 rounded-2xl bg-muted/20 p-3.5 ring-1 ring-foreground/5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Offers</span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">1</span>
              </div>

              <div className="group rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 shadow-xs ring-1 ring-emerald-500/20 transition-all duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Figma</h4>
                      <p className="text-[10px] text-muted-foreground">Product Engineer</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">$195k</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[9px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> NYC / Hybrid</span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold dark:text-emerald-400">Accepted 🎉</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="border-y border-border bg-muted/30 py-10 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-6 grid grid-cols-2 gap-8 md:grid-cols-4 text-center">
          <div>
            <h3 className="text-3xl font-extrabold text-foreground sm:text-4xl">120k+</h3>
            <p className="mt-1 text-sm text-muted-foreground">Applications Tracked</p>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-foreground sm:text-4xl">45%</h3>
            <p className="mt-1 text-sm text-muted-foreground">Avg. Interview Success Rate</p>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-foreground sm:text-4xl">30d</h3>
            <p className="mt-1 text-sm text-muted-foreground">Average Search Duration</p>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-foreground sm:text-4xl">4.9/5</h3>
            <p className="mt-1 text-sm text-muted-foreground">User Satisfaction Score</p>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Track smart. Search fast. Get hired.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            CareerFlow compiles every aspect of your professional recruitment timeline into a beautifully actionable console.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1 */}
          <div className="group rounded-3xl border border-border bg-card p-6 shadow-xs hover:-translate-y-1 hover:border-primary/50 hover:shadow-md transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground transition-colors group-hover:text-primary">Kanban Tracking</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Intuitively drag and drop your opportunities across pipelines. Track interviews, offers, and archive rejections cleanly.
            </p>
          </div>

          {/* Card 2 */}
          <div className="group rounded-3xl border border-border bg-card p-6 shadow-xs hover:-translate-y-1 hover:border-chart-1/50 hover:shadow-md transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-chart-1/10 text-chart-1 transition-transform duration-300 group-hover:scale-110">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground transition-colors group-hover:text-chart-1">AI Resume Customizer</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Instantly adjust your CV bullet points to perfectly align with specific job descriptions and pass standard ATS filters.
            </p>
          </div>

          {/* Card 3 */}
          <div className="group rounded-3xl border border-border bg-card p-6 shadow-xs hover:-translate-y-1 hover:border-chart-2/50 hover:shadow-md transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-chart-2/10 text-chart-2 transition-transform duration-300 group-hover:scale-110">
              <Calendar className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground transition-colors group-hover:text-chart-2">Interview Prep Suite</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Save key notes, research company objectives, prepare custom questions, and log automated mock-interview sessions.
            </p>
          </div>

          {/* Card 4 */}
          <div className="group rounded-3xl border border-border bg-card p-6 shadow-xs hover:-translate-y-1 hover:border-emerald-500/50 hover:shadow-md transition-all duration-300">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 transition-transform duration-300 group-hover:scale-110">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground transition-colors group-hover:text-emerald-500">Offer Analysis</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Compare salary, equity, bonuses, benefits, and local living costs side-by-side to make the absolute best career decision.
            </p>
          </div>
        </div>
      </section>

      {/* High Fidelity Testimonials */}
      <section className="mx-auto max-w-6xl px-6 pb-20 sm:pb-28">
        <div className="relative rounded-3xl border border-border bg-linear-to-b from-card to-card/50 p-8 shadow-xl">
          <div className="flex flex-col gap-6 md:flex-row items-center md:gap-10">
            <div className="flex -space-x-3 shrink-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-background bg-teal-500 text-xs font-bold text-white shadow-md">
                AM
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-background bg-indigo-500 text-xs font-bold text-white shadow-md">
                JD
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-background bg-rose-500 text-xs font-bold text-white shadow-md">
                SK
              </div>
            </div>
            <div>
              <blockquote className="text-lg font-medium text-foreground italic">
                &ldquo;CareerFlow completely transformed how I handled my job hunting. Going from a chaotic mess of notes to a clean, visual command center helped me land an offer at Figma with zero stress.&rdquo;
              </blockquote>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-bold text-foreground">Sarah K.</span>
                <span className="text-muted-foreground">&bull;</span>
                <span className="text-muted-foreground">Product Designer at Figma</span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified User
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="relative rounded-3xl border border-border bg-linear-to-b from-primary to-primary-foreground/10 px-8 py-16 text-center text-primary-foreground shadow-2xl overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-primary/80 via-primary to-indigo-950" />
          <h2 className="font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">
            Supercharge your career journey today.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-primary-foreground/80 sm:text-lg">
            Track your dream roles, optimize your resume, and negotiate the offer you deserve. It takes less than two minutes to get started.
          </p>
          <div className="mt-8 flex justify-center">
            <Button
              size="lg"
              className="bg-background text-foreground font-semibold hover:bg-background/90"
              nativeButton={false}
              render={<Link to="/signup">Start Tracking for Free</Link>}
            />
          </div>
        </div>
      </section>
    </main>
  )
}
