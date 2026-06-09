import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { user as userTable } from "@/db/schema/auth-schema"
import { applications } from "@/db/schema/schema"
import { eq, and } from "drizzle-orm"
import { agentGraph } from "@/server/agents/agents"

const ensureUserSession = async () => {
  try {
    const headers = getRequestHeaders()
    console.log("[resume ensureUserSession] Headers Keys:", Object.keys(headers || {}))
    console.log("[resume ensureUserSession] Cookie Header:", headers instanceof Headers ? headers.get("cookie") : (headers as any)?.cookie)
    const session = await auth.api.getSession({ headers })
    console.log("[resume ensureUserSession] Session user:", session?.user ? `${session.user.name} (${session.user.id})` : "None")
    if (!session || !session.user) {
      throw new Error("Unauthorized")
    }
    return session.user
  } catch (err: any) {
    console.error("[resume ensureUserSession] Error occurred:", err.message || err)
    throw err
  }
}


// 1. Get user resume data
export const getUserResume = createServerFn({ method: "POST" }).handler(
  async () => {
    const user = await ensureUserSession()
    const [dbUser] = await db
      .select({
        resumeUrl: userTable.resumeUrl,
        resumeText: userTable.resumeText,
      })
      .from(userTable)
      .where(eq(userTable.id, user.id))
    return dbUser || { resumeUrl: null, resumeText: null }
  }
)

// 2. Update user resume data
export const updateUserResume = createServerFn({ method: "POST" })
  .inputValidator((data: { resumeUrl?: string; resumeText: string }) => data)
  .handler(async ({ data }) => {
    const user = await ensureUserSession()

    await db
      .update(userTable)
      .set({
        resumeUrl: data.resumeUrl || null,
        resumeText: data.resumeText,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, user.id))

    return { success: true }
  })

// 3. Tailor / Analyze Application Resume using LangGraph Agent
export const tailorApplicationResume = createServerFn({ method: "POST" })
  .inputValidator((data: { appId: string; jdText: string }) => data)
  .handler(async ({ data }) => {
    const user = await ensureUserSession()

    // 1. Fetch saved resume
    const [dbUser] = await db
      .select({
        resumeText: userTable.resumeText,
      })
      .from(userTable)
      .where(eq(userTable.id, user.id))

    const resumeText = dbUser?.resumeText || ""

    // 2. Fetch the target application to verify ownership
    const [app] = await db
      .select()
      .from(applications)
      .where(and(eq(applications.id, data.appId), eq(applications.userId, user.id)))

    if (!app) {
      throw new Error("Application not found or unauthorized")
    }

    // 3. Run the LangGraph agent graph
    console.log(`Running LangGraph Agent for app ${data.appId}...`)
    const result = await agentGraph.invoke({
      jobDescription: data.jdText,
      resumeText: resumeText,
    })

    if (result.error) {
      throw new Error(result.error)
    }

    const extracted = result.extractedData || {}
    const fitScore = result.fitScore || 50
    const missingSkills = result.missingSkills || []
    const requiredSkills = extracted.requiredSkills || []
    const redFlags = extracted.redFlags || []
    const bulletRewrites = result.bulletRewrites || []

    // Parse salary from agent if we didn't have one
    let salaryMin = app.salaryMin
    let salaryMax = app.salaryMax
    if (extracted.salaryMin && !salaryMin) salaryMin = extracted.salaryMin
    if (extracted.salaryMax && !salaryMax) salaryMax = extracted.salaryMax

    // 4. Update the application tracking row
    const [updatedApp] = await db
      .update(applications)
      .set({
        company: extracted.company || app.company,
        role: extracted.role || app.role,
        location: extracted.location || app.location,
        jdText: data.jdText,
        fitScore,
        requiredSkills,
        missingSkills,
        redFlags,
        bulletRewrites,
        salaryMin,
        salaryMax,
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(applications.id, data.appId))
      .returning()

    return updatedApp
  })
