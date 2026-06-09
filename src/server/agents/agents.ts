import { StateGraph, Annotation } from "@langchain/langgraph"
import { ChatGoogle } from "@langchain/google";
import { z } from "zod"

// Define the schema for parsing job descriptions
const extractionSchema = z.object({
  company: z.string().describe("The name of the company hiring"),
  role: z.string().describe("The job role/title"),
  location: z.string().optional().describe("Work location (e.g. San Francisco, CA or Remote)"),
  salaryMin: z.number().optional().describe("Minimum annual salary in USD, e.g. 120k would be 120000. Specify null if not mentioned."),
  salaryMax: z.number().optional().describe("Maximum annual salary in USD, e.g. 180k would be 180000. Specify null if not mentioned."),
  source: z.enum(["linkedin", "wellfound", "naukri", "referral", "company_site", "other"]).default("other").describe("Job source channel"),
  requiredSkills: z.array(z.string()).describe("List of core skills, frameworks, or technologies required for this role"),
  redFlags: z.array(z.string()).describe("Any potential red flags or concerns (e.g., extremely long hours mentioned, lack of clarity, high turn-over hints, unrealistic requirements)"),
})

// Define the schema for extracting candidate skills and tailoring the resume
const analysisSchema = z.object({
  evaluations: z.array(
    z.object({
      skill: z.string().describe("The exact skill name from the provided REQUIRED SKILLS list"),
      isMatched: z.boolean().describe("Whether this skill is present or demonstrated (including synonyms/equivalents) in the candidate's resume"),
      reasoning: z.string().describe("Brief explanation of how the skill was demonstrated or why it is marked as missing"),
    })
  ).describe("An evaluation for each skill in the REQUIRED SKILLS list"),
  bulletRewrites: z.array(
    z.object({
      original: z.string().describe("A specific bullet point or section from candidate's resume that should be rewritten"),
      rewritten: z.string().describe("High-impact, tailored rewrite incorporating required keywords and STAR metrics aligned with JD requirements"),
      reason: z.string().describe("Why this rewrite was suggested and how it fits the job description"),
    })
  ).describe("3 to 5 highly tailored, direct resume bullet point rewrites to boost ATS fit score"),
})

export type ExtractedData = z.infer<typeof extractionSchema>
export type MatchData = z.infer<typeof analysisSchema>

// LangGraph state definition
const AgentState = Annotation.Root({
  jobDescription: Annotation<string>(),
  resumeText: Annotation<string>(),
  extractedData: Annotation<ExtractedData>(),
  fitScore: Annotation<number>(),
  missingSkills: Annotation<string[]>(),
  bulletRewrites: Annotation<MatchData["bulletRewrites"]>(),
  error: Annotation<string | null>(),
})

// Helper to instantiate ChatGoogle
const getModel = (temperature = 0) => {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    console.warn("WARNING: GOOGLE_API_KEY is not defined. Falling back to mocked responses.")
  }

  const gModel = new ChatGoogle({
    model: "gemini-3-flash-preview",
    temperature,
  })

  return gModel
}

// Node 1: Extract Job Description details
async function extractJDNode(state: typeof AgentState.State) {
  try {
    const apiKey = process.env.GOOGLE_API_KEY
    if (!apiKey) {
      throw new Error("GOOGLE_API_KEY is not defined. Please configure it in your environment settings.")
    }

    const model = getModel().withStructuredOutput(extractionSchema)
    const prompt = `Analyze the following job description and extract the details as requested.
---
JOB DESCRIPTION:
${state.jobDescription}
---`

    const extracted = await model.invoke(prompt)
    return { extractedData: extracted }
  } catch (err: any) {
    console.error("Error in extractJDNode:", err)
    return {
      error: `Failed to extract JD: ${err.message}`,
      extractedData: {
        company: "Unknown",
        role: "Unknown",
        location: "Remote",
        requiredSkills: [],
        redFlags: [],
        source: "other" as const,
      },
    }
  }
}

// Node 2: Analyze fit and suggest bullet rewrites
async function scoreAndTailorNode(state: typeof AgentState.State) {
  try {
    const apiKey = process.env.GOOGLE_API_KEY
    const resumeText = state.resumeText || "No resume uploaded."

    if (!apiKey) {
      throw new Error("GOOGLE_API_KEY is not defined. Please configure it in your environment settings.")
    }

    const jdSkills = state.extractedData.requiredSkills || []

    const model = getModel(0).withStructuredOutput(analysisSchema)
    const prompt = `You are an expert ATS optimization agent and technical hiring manager. 
Analyze the candidate's resume and determine which of the required job description skills are present or demonstrated.

For each skill in the "REQUIRED SKILLS" list, evaluate if the candidate has it.
Be generous with synonyms and abbreviations (e.g., "Postgres" matches "PostgreSQL", "React" matches "React.js", "docker" matches "Docker Compose", "ci/cd" matches "Continuous Integration", "ts" matches "TypeScript").

Also, suggest 3-5 high-impact resume bullet point rewrites that target the candidate's gaps or align their achievements with the job description.

---
REQUIRED SKILLS TO EVALUATE:
${jdSkills.length > 0 ? jdSkills.join(", ") : "None"}

---
CANDIDATE RESUME:
${resumeText}
---`

    const result = await model.invoke(prompt)
    const evaluations = result.evaluations || []

    // Map evaluation outcomes back to the JD skills
    const matchedSkills: string[] = []
    const missingSkills: string[] = []

    for (const jdSkill of jdSkills) {
      const evaluation = evaluations.find(
        e => e.skill.toLowerCase().trim() === jdSkill.toLowerCase().trim()
      )

      const isMatched = evaluation ? evaluation.isMatched : false

      if (isMatched) {
        matchedSkills.push(jdSkill)
      } else {
        missingSkills.push(jdSkill)
      }
    }

    const fitScore = jdSkills.length > 0
      ? Math.round((matchedSkills.length / jdSkills.length) * 100)
      : 100

    return {
      fitScore,
      missingSkills,
      bulletRewrites: result.bulletRewrites,
    }
  } catch (err: any) {
    console.error("Error in scoreAndTailorNode:", err)
    return {
      error: `Failed to analyze fit: ${err.message}`,
      fitScore: 50,
      missingSkills: state.extractedData.requiredSkills || [],
      bulletRewrites: [],
    }
  }
}

// Create the State Graph workflow
const workflow = new StateGraph(AgentState)
  .addNode("extractJD", extractJDNode)
  .addNode("scoreAndTailor", scoreAndTailorNode)
  .addEdge("__start__", "extractJD")
  .addEdge("extractJD", "scoreAndTailor")
  .addEdge("scoreAndTailor", "__end__")

export const agentGraph = workflow.compile()
