type Env = {
  SSSFN_GAS_WEB_APP_URL?: string;
};

type PagesContext = {
  request: Request;
  env: Env;
};

function json(data: unknown, status: number, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function isAllowedGasUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "script.google.com" &&
      /^\/macros\/s\/[^/]+\/exec$/.test(url.pathname) &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

/**
 * Same-origin proxy for the existing SSSFN Google Apps Script API.
 * The GAS deployment URL is supplied through a Cloudflare Pages secret/variable,
 * never embedded into the browser bundle.
 */
export async function onRequest({ request, env }: PagesContext): Promise<Response> {
  if (request.method !== "POST") {
    return json(
      { status: "error", message: "Method not allowed" },
      405,
      { Allow: "POST" },
    );
  }

  const gasUrl = String(env?.SSSFN_GAS_WEB_APP_URL || "").trim();
  if (!gasUrl || !isAllowedGasUrl(gasUrl)) {
    return json(
      { status: "error", message: "SSSFN GAS backend is not configured for this environment" },
      503,
    );
  }

  let rawBody = "";
  try {
    rawBody = await request.text();
  } catch {
    return json({ status: "error", message: "Unable to read request body" }, 400);
  }

  if (!rawBody.trim()) {
    return json({ status: "error", message: "Empty request body" }, 400);
  }

  try {
    JSON.parse(rawBody);
  } catch {
    return json({ status: "error", message: "Request body must be valid JSON" }, 400);
  }

  try {
    const upstream = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: rawBody,
      redirect: "follow",
      cache: "no-store",
    });

    const responseText = await upstream.text();
    const contentType =
      upstream.headers.get("content-type") || "application/json; charset=utf-8";

    return new Response(responseText, {
      status: upstream.status,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return json(
      { status: "error", message: "ไม่สามารถเชื่อมต่อ Google Apps Script ผ่าน Cloudflare Proxy ได้" },
      502,
    );
  }
}
