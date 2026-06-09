import { sql, relations } from "drizzle-orm"
import {
  pgTable,
  uuid,
  text,
  integer,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core"
import { ts, uuidv7PrimaryKey } from "@/db/dbUtils"
import { user } from "@/db/schema/auth-schema"

export const statusEnum = pgEnum("status", [
  "wishlist",
  "applied",
  "interview",
  "offer",
  "rejected",
  "declined",
])

export const sourceEnum = pgEnum("source", [
  "linkedin",
  "wellfound",
  "naukri",
  "referral",
  "company_site",
  "other",
])

export type BulletRewrite = {
  original: string
  rewritten: string
  reason: string
}

export const applications = pgTable(
  "applications",
  {
    id: uuidv7PrimaryKey(),

    userId: uuid("user_id")
      .references(() => user.id, { onDelete: "cascade" })
      .notNull(),

    company: text("company").notNull(),
    role: text("role").notNull(),
    jobUrl: text("job_url"),
    jdText: text("jd_text"),
    location: text("location"),
    source: sourceEnum("source").default("other"),

    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),

    status: statusEnum("status").default("applied").notNull(),
    fitScore: integer("fit_score"),

    requiredSkills: jsonb("required_skills").$type<string[]>(),

    missingSkills: jsonb("missing_skills").$type<string[]>(),

    redFlags: jsonb("red_flags").$type<string[]>(),

    bulletRewrites: jsonb("bullet_rewrites").$type<BulletRewrite[]>(),

    appliedAt: ts("applied_at").defaultNow().notNull(),
    nextFollowupAt: ts("next_followup_at"),
    lastActivityAt: ts("last_activity_at").defaultNow().notNull(),
    updatedAt: ts("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("app_user_activity_idx").on(
      t.userId,
      t.lastActivityAt
    ),
    index("app_status_idx").on(t.status),
    index("app_followup_idx")
      .on(t.nextFollowupAt)
      .where(sql`${t.nextFollowupAt} IS NOT NULL`),
  ]
)

export const notes = pgTable("notes", {
  id: uuidv7PrimaryKey(),

  applicationId: uuid("application_id")
    .references(() => applications.id, { onDelete: "cascade" })
    .notNull(),

  content: text("content").notNull(),
  createdAt: ts("created_at").defaultNow().notNull(),
  updatedAt: ts("updated_at").defaultNow().notNull(),
})

export const applicationsRelations = relations(applications, ({ one, many }) => ({
  user: one(user, {
    fields: [applications.userId],
    references: [user.id],
  }),
  notes: many(notes),
}))

export const notesRelations = relations(notes, ({ one }) => ({
  application: one(applications, {
    fields: [notes.applicationId],
    references: [applications.id],
  }),
}))
