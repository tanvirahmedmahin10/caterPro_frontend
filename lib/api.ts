function getApiBaseUrl() {
  const origin =
    process.env.NEXT_PUBLIC_API_URL ??
    (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "")

  if (!URL.canParse(origin)) {
    throw new Error("Set NEXT_PUBLIC_API_URL to the backend origin")
  }

  const url = new URL(origin)
  if (
    !["http:", "https:"].includes(url.protocol) ||
    (origin !== url.origin && origin !== url.origin + "/")
  ) {
    throw new Error("NEXT_PUBLIC_API_URL must be an HTTP(S) origin")
  }
  return url.origin + "/api/v1"
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export async function apiRequest<T>(
  path: `/${string}`,
  options: RequestInit = {}
): Promise<T | undefined> {
  const url = getApiBaseUrl() + path
  const headers = new Headers(options.headers)
  headers.set("Accept", "application/json")

  let response: Response
  try {
    response = await fetch(url, {
      cache: "no-store",
      ...options,
      headers,
    })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(0, "Could not reach the server")
  }

  if (response.status === 204) return undefined
  const result: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      response.status < 500 &&
      result &&
      typeof result === "object" &&
      "success" in result &&
      result.success === false &&
      "message" in result &&
      typeof result.message === "string"
        ? result.message
        : "Request failed"
    throw new ApiError(response.status, message)
  }

  if (
    !result ||
    typeof result !== "object" ||
    !("success" in result) ||
    result.success !== true ||
    !("data" in result)
  ) {
    throw new ApiError(response.status, "Unexpected server response")
  }
  return result.data as T
}

export async function checkHealth(signal?: AbortSignal) {
  const data = await apiRequest<unknown>("/health", { signal })
  if (
    !data ||
    typeof data !== "object" ||
    !("status" in data) ||
    data.status !== "ok"
  ) {
    throw new ApiError(200, "Unexpected health response")
  }
  return data.status
}
