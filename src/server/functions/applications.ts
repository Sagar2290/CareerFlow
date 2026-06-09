import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { applications } from "@/db/schema/schema"
import { eq, and, desc } from "drizzle-orm"
import { ChatOpenAI } from "@langchain/openai"

const ensureUserSession = async () => {
  try {
    const headers = getRequestHeaders()
    console.log("[ensureUserSession] Headers Keys:", Object.keys(headers || {}))
    console.log("[ensureUserSession] Cookie Header:", headers instanceof Headers ? headers.get("cookie") : (headers as any)?.cookie)
    const session = await auth.api.getSession({ headers })
    console.log("[ensureUserSession] Session user:", session?.user ? `${session.user.name} (${session.user.id})` : "None")
    if (!session || !session.user) {
      throw new Error("Unauthorized")
    }
    return session.user
  } catch (err: any) {
    console.error("[ensureUserSession] Error occurred:", err.message || err)
    throw err
  }
}

// 1. Fetch all applications
export const getApplications = createServerFn({ method: "POST" }).handler(
  async () => {
    const user = await ensureUserSession()

    const apps = await db
      .select()
      .from(applications)
      .where(eq(applications.userId, user.id))
      .orderBy(desc(applications.lastActivityAt))

    return apps
  }
)

// 2. Create Application
export const createApplication = createServerFn({ method: "POST" })
  .inputValidator((data: { company: string; role: string; location?: string; locationType?: string; salary?: string; stage: any; notes?: string }) => data)
  .handler(async ({ data }) => {
    const user = await ensureUserSession()

    // Parse salary if provided, e.g. "$160k - $210k" => salaryMin = 160000, salaryMax = 210000
    let salaryMin = null
    let salaryMax = null
    if (data.salary) {
      const numbers = data.salary.match(/\d+/g)
      if (numbers && numbers.length > 0) {
        salaryMin = parseInt(numbers[0]) * 1000
        salaryMax = numbers[1] ? parseInt(numbers[1]) * 1000 : salaryMin
      }
    }

    const [newApp] = await db
      .insert(applications)
      .values({
        userId: user.id,
        company: data.company,
        role: data.role,
        location: data.location || "Remote",
        status: data.stage || "wishlist",
        salaryMin,
        salaryMax,
        jdText: data.notes || "",
        appliedAt: new Date(),
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    return newApp
  })

// 3. Update Application (Status, basic info, etc.)
export const updateApplication = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string
      company?: string
      role?: string
      location?: string
      status?: any
      jdText?: string
      salaryMin?: number | null
      salaryMax?: number | null
      fitScore?: number | null
      requiredSkills?: any
      missingSkills?: any
      redFlags?: any
      bulletRewrites?: any
      nextFollowupAt?: Date | null
      appliedAt?: Date
    }) => data
  )
  .handler(async ({ data }) => {
    const user = await ensureUserSession()

    // Ensure ownership
    const [existing] = await db
      .select()
      .from(applications)
      .where(and(eq(applications.id, data.id), eq(applications.userId, user.id)))

    if (!existing) {
      throw new Error("Application not found or unauthorized")
    }

    const updatedData: Partial<typeof applications.$inferInsert> = {
      updatedAt: new Date(),
      lastActivityAt: new Date(),
    }

    if (data.company !== undefined) updatedData.company = data.company
    if (data.role !== undefined) updatedData.role = data.role
    if (data.location !== undefined) updatedData.location = data.location
    if (data.status !== undefined) updatedData.status = data.status
    if (data.jdText !== undefined) updatedData.jdText = data.jdText
    if (data.salaryMin !== undefined) updatedData.salaryMin = data.salaryMin
    if (data.salaryMax !== undefined) updatedData.salaryMax = data.salaryMax
    if (data.fitScore !== undefined) updatedData.fitScore = data.fitScore
    if (data.requiredSkills !== undefined) updatedData.requiredSkills = data.requiredSkills
    if (data.missingSkills !== undefined) updatedData.missingSkills = data.missingSkills
    if (data.redFlags !== undefined) updatedData.redFlags = data.redFlags
    if (data.bulletRewrites !== undefined) updatedData.bulletRewrites = data.bulletRewrites
    if (data.nextFollowupAt !== undefined) updatedData.nextFollowupAt = data.nextFollowupAt
    if (data.appliedAt !== undefined) updatedData.appliedAt = data.appliedAt

    const [updatedApp] = await db
      .update(applications)
      .set(updatedData)
      .where(eq(applications.id, data.id))
      .returning()

    return updatedApp
  })

// 4. Delete Application
export const deleteApplication = createServerFn({ method: "POST" })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    const user = await ensureUserSession()

    const [deleted] = await db
      .delete(applications)
      .where(and(eq(applications.id, id), eq(applications.userId, user.id)))
      .returning()

    return deleted
  })

// 5. AI Generate Follow-up Outreach Email Draft
export const generateFollowupEmail = createServerFn({ method: "POST" })
  .inputValidator((appId: string) => appId)
  .handler(async ({ data: appId }) => {
    const user = await ensureUserSession()

    const [app] = await db
      .select()
      .from(applications)
      .where(and(eq(applications.id, appId), eq(applications.userId, user.id)))

    if (!app) {
      throw new Error("Application not found")
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not defined. Please configure it in your environment settings.")
    }

    try {
      const model = new ChatOpenAI({
        modelName: "gpt-4o-mini",
        temperature: 0.7,
        openAIApiKey: apiKey,
      })

      const resumeText = (user as any).resumeText || ""
      const prompt = `You are a professional, confident career outreach agent. 
Draft a warm, highly compelling follow-up email for a candidate who applied to a role 7 days ago and has not received a response.
Make it feel organic, personal, and tailored—avoiding typical robotic templates. No brackets or placeholders.

CANDIDATE NAME: ${user.name}
TARGET COMPANY: ${app.company}
ROLE: ${app.role}
JOB CONTEXT: ${app.jdText || ""}
CANDIDATE BACKGROUND SUMMARY (from resume): ${resumeText.substring(0, 1500)}

Format your output as a JSON object containing:
{
  "subject": "Email Subject Line",
  "body": "Full body text of the email"
}`

      const response = await model.invoke(prompt, {
        response_format: { type: "json_object" },
      })

      const parsed = JSON.parse(response.text)
      return {
        subject: parsed.subject || `Follow-up: ${app.role} application at ${app.company}`,
        body: parsed.body || "",
      }
    } catch (err: any) {
      console.error("Error generating follow-up email:", err)
      throw new Error(`Failed to generate follow-up email: ${err.message}`)
    }
  })
