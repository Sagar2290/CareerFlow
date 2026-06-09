import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { auth } from "@/lib/auth"

export const getSession = createServerFn({ method: "POST" }).handler(
  async () => {
    try {
      const headers = getRequestHeaders()
      console.log("[getSession] Headers Keys:", Object.keys(headers || {}))
      console.log("[getSession] Cookie Header:", headers instanceof Headers ? headers.get("cookie") : (headers as any)?.cookie)
      const session = await auth.api.getSession({ headers })
      console.log("[getSession] Session user:", session?.user ? `${session.user.name} (${session.user.id})` : "None")
      return session
    } catch (err: any) {
      console.error("[getSession] Error:", err.message || err)
      return null
    }
  }
)

export const ensureSession = createServerFn({ method: "POST" }).handler(
  async () => {
    try {
      const headers = getRequestHeaders()
      console.log("[ensureSession] Headers Keys:", Object.keys(headers || {}))
      console.log("[ensureSession] Cookie Header:", headers instanceof Headers ? headers.get("cookie") : (headers as any)?.cookie)
      const session = await auth.api.getSession({ headers })
      console.log("[ensureSession] Session user:", session?.user ? `${session.user.name} (${session.user.id})` : "None")
      if (!session) {
        throw new Error("Unauthorized")
      }
      return session
    } catch (err: any) {
      console.error("[ensureSession] Error:", err.message || err)
      throw err
    }
  }
)

