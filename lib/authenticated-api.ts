import { authClient, authServerURL } from "@/lib/auth-client"

type ApiResponse<T> = { data?: T; message?: string }
type AuthenticatedRequestOptions = RequestInit & { json?: object }

export async function requestAuthenticatedApi<T>(
  path: string,
  { json, ...options }: AuthenticatedRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { data } = await authClient.token({
    fetchOptions: { signal: options.signal ?? undefined },
  })
  if (!data?.token)
    throw new Error("Couldn’t verify your session. Log in again and retry.")

  const headers = new Headers({ Authorization: `Bearer ${data.token}` })
  const body = json ? JSON.stringify(json) : options.body
  if (body) headers.set("Content-Type", "application/json")
  const response = await fetch(new URL(path, authServerURL), {
    ...options,
    body,
    headers,
    credentials: "include",
    cache: "no-store",
  })
  const result: ApiResponse<T> | null = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new Error(
      result?.message ?? "Couldn’t complete the request. Try again."
    )
  }
  return result
}

export async function requestAuthenticatedData<T>(
  path: string,
  options?: AuthenticatedRequestOptions
): Promise<T> {
  const { data, message } = await requestAuthenticatedApi<T>(path, options)
  if (data === undefined)
    throw new Error(message ?? "Couldn’t complete the request. Try again.")
  return data
}
