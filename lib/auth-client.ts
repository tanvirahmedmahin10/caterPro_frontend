import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins"

export const authServerURL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
export const authClient = createAuthClient({
  baseURL: authServerURL,
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: { phoneNumber: { type: "string", required: false } },
    }),
  ],
})
