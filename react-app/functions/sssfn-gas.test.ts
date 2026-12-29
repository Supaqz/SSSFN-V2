import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "./api/sssfn-gas";

const gasUrl = "https://script.google.com/macros/s/staging-deployment-id/exec";

function context(method: string, body?: string, env: Record<string, string> = {}) {
  return {
    request: new Request("https://sssfn-preview.pages.dev/api/sssfn-gas", {
      method,
      ...(body === undefined ? {} : { body }),
      headers: { "Content-Type": "text/plain;charset=utf-8" },
    }),
    env,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Cloudflare GAS proxy", () => {
  it("allows POST only", async () => {
    const response = await onRequest(context("GET", undefined, { SSSFN_GAS_WEB_APP_URL: gasUrl }));
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
    expect(await response.json()).toMatchObject({ status: "error" });
  });

  it("fails closed when the backend environment variable is missing", async () => {
    const response = await onRequest(context("POST", JSON.stringify({ action: "loadPublicData" })));
    expect(response.status).toBe(503);
  });

  it("rejects non-GAS hosts to prevent the proxy being used as an open proxy", async () => {
    const response = await onRequest(
      context("POST", JSON.stringify({ action: "loadPublicData" }), {
        SSSFN_GAS_WEB_APP_URL: "https://example.com/collect",
      }),
    );
    expect(response.status).toBe(503);
  });

  it("rejects an empty body", async () => {
    const response = await onRequest(context("POST", "", { SSSFN_GAS_WEB_APP_URL: gasUrl }));
    expect(response.status).toBe(400);
  });

  it("rejects invalid JSON", async () => {
    const response = await onRequest(context("POST", "{bad", { SSSFN_GAS_WEB_APP_URL: gasUrl }));
    expect(response.status).toBe(400);
  });

  it("forwards the exact JSON payload and follows the GAS redirect server-side", async () => {
    const payload = JSON.stringify({ action: "loadPublicData", studentId: "TEST-001" });
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "success", data: { students: [] } }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequest(
      context("POST", payload, { SSSFN_GAS_WEB_APP_URL: gasUrl }),
    );

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe(gasUrl);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: payload,
      redirect: "follow",
      cache: "no-store",
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(await response.json()).toMatchObject({ status: "success" });
  });

  it("returns a safe gateway error when the upstream request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network detail")));
    const response = await onRequest(
      context("POST", JSON.stringify({ action: "loadPublicData" }), {
        SSSFN_GAS_WEB_APP_URL: gasUrl,
      }),
    );
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ status: "error" });
  });
});
