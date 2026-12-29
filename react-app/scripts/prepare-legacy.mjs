import { copyFile, mkdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(scriptDir, "..");
const repositoryDir = resolve(appDir, "..");
const sourceHtml = resolve(repositoryDir, "index.html");
const sourceLogo = resolve(repositoryDir, "logo-2.png");
const outputDir = resolve(appDir, "public", "legacy");

const html = await readFile(sourceHtml, "utf8");
if (!html.includes("data-api-url=") || !html.includes("function callBackend")) {
  throw new Error("Legacy SSSFN entry is missing its expected API bootstrap; refusing to create a compatibility bundle.");
}
if (!html.includes("loginGoogleAdmin") || !html.includes("loginGoogleStudent")) {
  throw new Error("Legacy SSSFN Google login handlers were not found; refusing to create a compatibility bundle.");
}

await mkdir(outputDir, { recursive: true });
await copyFile(sourceHtml, resolve(outputDir, "index.html"));
await copyFile(sourceLogo, resolve(outputDir, "logo-2.png"));

console.log("Legacy SSSFN compatibility runtime prepared from the repository root.");
console.log("The source index.html and logo-2.png were copied without modifying their contents.");
