import assert from "node:assert/strict"
import { after, test } from "node:test"
import { ApiError, apiRequest, checkHealth } from "../lib/api.ts"

const originalOrigin = process.env.NEXT_PUBLIC_API_URL
process.env.NEXT_PUBLIC_API_URL = "http://localhost:8000/"
after(() => {
  if (originalOrigin === undefined) delete process.env.NEXT_PUBLIC_API_URL
  else process.env.NEXT_PUBLIC_API_URL = originalOrigin
})

test("health uses the API prefix and validates the response", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "http://localhost:8000/api/v1/health")
    assert.equal(options.cache, "no-store")
    return Response.json({ success: true, data: { status: "ok" } })
  })
  assert.equal(await checkHealth(), "ok")
})

test("empty responses and invalid health data are distinct", async (t) => {
  const fetch = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 204 })
  )
  assert.equal(await apiRequest("/empty"), undefined)
  fetch.mock.mockImplementation(async () =>
    Response.json({ success: true, data: {} })
  )
  await assert.rejects(checkHealth(), /Unexpected health response/)
})

test("network errors and non-JSON failures omit internal details", async (t) => {
  const fetch = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("private", { status: 502 })
  )
  await assert.rejects(checkHealth(), {
    status: 502,
    message: "Request failed",
  })
  fetch.mock.mockImplementation(async () => {
    throw new Error("private")
  })
  await assert.rejects(
    checkHealth(),
    (error) =>
      error instanceof ApiError &&
      error.status === 0 &&
      !error.message.includes("private")
  )
})
