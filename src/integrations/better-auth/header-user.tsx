import { authClient } from "@/lib/auth-client"
import { Link, useRouter } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"

export default function BetterAuthHeader() {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()

  if (isPending) {
    return <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-3">
        {session.user.image ? (
          <img
            src={session.user.image}
            alt={session.user.name || "User avatar"}
            className="h-8 w-8 rounded-full border border-border object-cover"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted">
            <span className="text-xs font-semibold text-muted-foreground">
              {session.user.name?.charAt(0).toUpperCase() || "U"}
            </span>
          </div>
        )}
        <Button
          variant="outline"
          onClick={async () => {
            await authClient.signOut({
              fetchOptions: {
                onSuccess: () => {
                  void router.invalidate()
                },
              },
            })
          }}
        >
          Log out
        </Button>
      </div>
    )
  }

  return (
    <Button
      variant={"secondary"}
      nativeButton={false}
      render={<Link to="/login">Log in</Link>}
    ></Button>
  )
}
