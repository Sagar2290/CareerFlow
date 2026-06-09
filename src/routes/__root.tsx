import {
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
  useMatches,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Footer from "../components/Footer"
import Header from "../components/Header"

import TanStackQueryDevtools from "../integrations/tanstack-query/devtools"

import appCss from "../styles.css?url"

import type { QueryClient } from "@tanstack/react-query"

interface MyRouterContext {
  queryClient: QueryClient
}

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "CareerFlow - Ultimate Job Search Companion",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const matches = useMatches()
  const isProtected = matches.some((match) => match.routeId.includes('/_protected'))

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="font-sans wrap-anywhere antialiased">
        {!isProtected && <Header />}
        {children}
        {!isProtected && <Footer />}
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main 
      className="flex min-h-[75vh] w-full flex-col items-center justify-center p-6 md:p-10 bg-background overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(circle at 40% 40%, color-mix(in oklch, var(--primary) 8%, transparent), transparent 40%),
          radial-gradient(circle at 60% 60%, color-mix(in oklch, var(--chart-2) 8%, transparent), transparent 40%)
        `
      }}
    >

      <div className="w-full max-w-md text-center">
        {/* Animated Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold text-foreground shadow-xs">
          <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
          404 Error
        </div>

        <h1 className="mt-6 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Lost in transit
        </h1>

        <p className="mt-4 text-base text-muted-foreground">
          The page you are looking for doesn't exist or has been moved to another pipeline. Let's get you back on track.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            nativeButton={false}
            render={
              <Link
                to="/"
                className="inline-flex items-center gap-2 font-semibold"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Home
              </Link>
            }
          />
        </div>
      </div>
    </main>
  )
}
