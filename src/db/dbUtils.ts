import { sql } from "drizzle-orm"
import { timestamp, uuid } from "drizzle-orm/pg-core"

export const uuidv7PrimaryKey = () =>
  uuid()
    .primaryKey()
    .default(sql`uuidv7()`)

export const ts = (name: string) =>
  timestamp(name, { withTimezone: true, mode: "date" })
