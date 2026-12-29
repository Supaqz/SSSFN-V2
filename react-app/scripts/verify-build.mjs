import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = resolve(fileURLToPath(new URL(".", import.meta.url)));
const appDir = resolve(scriptDir, "..");
const distDir = resolve(appDir, "dist");
const required = [
  resolve(distDir, "index.html"),
  resolve(distDir, "_routes.json"),
  resolve(distDir, "legacy", "index.html"),
  resolve(distDir, "legacy", "logo-2.png"),
];

for (const file of required) {
  try {
    await access(file);
  } catch {
    throw new Error(`Build output is missing required runtime asset: ${file}`);
  }
}

const legacyHtml = await readFile(resolve(distDir, "legacy", "index.html"), "utf8");
for (const marker of ["data-api-url=\"/api/sssfn-gas\"", "loginGoogleAdmin", "loginGoogleStudent", "function callBackend"]) {
  if (!legacyHtml.includes(marker)) {
    throw new Error(`Cloudflare runtime is missing required marker: ${marker}`);
  }
}
if (/data-api-url=["']https:\/\/script\.google\.com/i.test(legacyHtml)) {
  throw new Error("Cloudflare runtime must not expose a direct browser-to-GAS endpoint.");
}

const routes = JSON.parse(await readFile(resolve(distDir, "_routes.json"), "utf8"));
if (routes.version !== 1 || !Array.isArray(routes.include) || !routes.include.includes("/api/*")) {
  throw new Error("Cloudflare Pages _routes.json must limit Function invocation to /api/*.");
}

console.log("Build verification passed: React entry, SSSFN compatibility runtime, same-origin GAS proxy route, and Pages route filter are present.");
