import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins"
import { authServerURL } from "./auth-url"

export { authServerURL } from "./auth-url"
export const authClient = createAuthClient({
  baseURL: authServerURL,
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: { phoneNumber: { type: "string", required: false } },
    }),
  ],
})
