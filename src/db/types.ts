import type { InferSelectModel, InferInsertModel } from "drizzle-orm"
import type { applications, notes, BulletRewrite } from "./schema/schema"
import type { user } from "./schema/auth-schema.ts"

import { statusEnum, sourceEnum } from "./schema/schema"

export type User = InferSelectModel<typeof user>
export type NewUser = InferInsertModel<typeof user>

export type Application = InferSelectModel<typeof applications>
export type NewApplication = InferInsertModel<typeof applications>

export type Note = InferSelectModel<typeof notes>
export type NewNote = InferInsertModel<typeof notes>

export type ApplicationWithNotes = Application & {
  notes: Note[]
}

export type { BulletRewrite }

export type ApplicationStatus = typeof statusEnum.enumValues[number]
export type ApplicationSource = typeof sourceEnum.enumValues[number]
