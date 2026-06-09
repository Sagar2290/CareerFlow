import { betterAuth } from "better-auth"
import { tanstackStartCookies } from "better-auth/tanstack-start"
import { drizzleAdapter } from "@better-auth/drizzle-adapter"
import { admin } from "better-auth/plugins"
import { db } from "@/db"
import * as schema from "@/db/schema/auth-schema"

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [admin(), tanstackStartCookies()], // make sure tanstackStartCookies() is the last plugin in the array
  advanced: {
    database: {
      generateId: false,
    },
  },
})
