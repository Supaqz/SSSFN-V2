import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(scriptDir, "..");
const repositoryDir = resolve(appDir, "..");
const sourceHtml = resolve(repositoryDir, "index.html");
const sourceLogo = resolve(repositoryDir, "logo-2.png");
const outputDir = resolve(appDir, "public", "legacy");
const useCloudflareProxy = process.argv.includes("--cloudflare");

const html = await readFile(sourceHtml, "utf8");
if (!html.includes("data-api-url=") || !html.includes("function callBackend")) {
  throw new Error("Legacy SSSFN entry is missing its expected API bootstrap; refusing to create a compatibility bundle.");
}
if (!html.includes("loginGoogleAdmin") || !html.includes("loginGoogleStudent")) {
  throw new Error("Legacy SSSFN Google login handlers were not found; refusing to create a compatibility bundle.");
}

let runtimeHtml = html;
if (useCloudflareProxy) {
  const gasUrlPattern = /data-api-url=(["'])https:\/\/script\.google\.com\/macros\/s\/[^"']+\/exec\1/g;
  const matches = runtimeHtml.match(gasUrlPattern) || [];
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one GAS /exec bootstrap URL, found ${matches.length}; refusing to rewrite an unexpected source file.`);
  }
  runtimeHtml = runtimeHtml.replace(gasUrlPattern, 'data-api-url="/api/sssfn-gas"');
  if (/data-api-url=["']https:\/\/script\.google\.com/i.test(runtimeHtml)) {
    throw new Error("Cloudflare bundle still contains a direct browser-to-GAS URL.");
  }
}

await mkdir(outputDir, { recursive: true });
await writeFile(resolve(outputDir, "index.html"), runtimeHtml, "utf8");
await copyFile(sourceLogo, resolve(outputDir, "logo-2.png"));

console.log(
  useCloudflareProxy
    ? "Legacy SSSFN runtime prepared with the same-origin Cloudflare GAS proxy."
    : "Legacy SSSFN runtime prepared with its original API URL for local development.",
);
console.log("The repository-root index.html and logo-2.png were not modified.");
