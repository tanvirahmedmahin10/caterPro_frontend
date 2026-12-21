import { requestAuthenticatedData } from "@/lib/authenticated-api"

export type ProfileChanges = {
  name: string
  phoneNumber: string
  image: string
  businessName?: string
  businessDescription?: string
  businessPhone?: string
  businessAddress?: string
  businessImage?: string
}

export type Profile = ProfileChanges & { email: string }

const profilePath = "/api/v1/users/me"

export const profileApi = {
  get(signal: AbortSignal) {
    return requestAuthenticatedData<Profile>(profilePath, { signal })
  },

  update(changes: ProfileChanges) {
    return requestAuthenticatedData<Profile>(profilePath, {
      method: "PATCH",
      json: changes,
    })
  },
}
