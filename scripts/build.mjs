import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");

const ROOT = process.cwd();
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const SRC_FILES = [
  "src/http.js",
  "src/rate-limit.js",
  "src/crypto.js",
  "src/db.js",
  "src/security.js",
  "src/admin-runtime.js",
  "src/admin-page.js",
  "src/pages.js",
  "src/chat.js",
  "src/image.js",
  "src/api.js",
  "src/worker.js"
];
const CLIENT_MODULES = [
  "src/client/01-bootstrap-demo.js",
  "src/client/02-i18n.js",
  "src/client/03-dom-state-dialogs.js",
  "src/client/04-api-markdown.js",
  "src/client/05-workspace-ui.js",
  "src/client/06-rtx-webgl.js",
  "src/client/07-chat-events-boot.js"
];

// 1. Single-source Workspace CSS -> minify & sync into both public/index.html and public/app.js
const workspaceCssPath = path.join(ROOT, "src", "client", "workspace.css");
const rawWorkspaceCss = fs.readFileSync(workspaceCssPath, "utf8").trim();
const workspaceCss = esbuild.transformSync(rawWorkspaceCss, { loader: "css", minify: true }).code.trim();

const indexHtmlPath = path.join(ROOT, "public", "index.html");
const rawIndexHtml = fs.readFileSync(indexHtmlPath, "utf8");
const cssBlockRe = /(\/\* CHATDOG_V2_UI_CSS_START \*\/)[\s\S]*?(\/\* CHATDOG_V2_UI_CSS_END \*\/)/;
if (!cssBlockRe.test(rawIndexHtml)) {
  throw new Error("CHATDOG_V2_UI_CSS_START/END markers not found in public/index.html");
}
let syncedIndexHtml = rawIndexHtml
  .replace(cssBlockRe, (_m, start, end) => `${start}\n${workspaceCss}\n${end}`)
  .replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/g, (match, attrs, css) => {
    if (css.includes("CHATDOG_V2_UI_CSS_START")) return match;
    const minified = esbuild.transformSync(css, { loader: "css", minify: true }).code.trim();
    return `<style${attrs}>${minified}</style>`;
  })
  .replace(/\/app\.js\?v=[0-9]+\.[0-9]+\.[0-9]+/g, `/app.js?v=${PKG.version}`);
if (syncedIndexHtml !== rawIndexHtml) {
  fs.writeFileSync(indexHtmlPath, syncedIndexHtml, "utf8");
}

// 2. Compile & minify modular src/client/*.js (+ shared admin runtime) -> public/app.js
const adminRuntimeClientSrc = fs
  .readFileSync(path.join(ROOT, "src", "admin-runtime.js"), "utf8")
  .trimEnd()
  .replace(/^export\s+(?=function\b)/m, "");

const clientParts = [
  "(() => {",
  '  "use strict";',
  adminRuntimeClientSrc
];
for (const rel of CLIENT_MODULES) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8").trimEnd();
  clientParts.push(src);
}
clientParts.push("})();");

const appJsMarker = "__CHATDOG_V2_UI_CSS__";
let appJsSource = `${clientParts.join("\n")}\n`;
if (!appJsSource.includes(appJsMarker)) {
  throw new Error(`Client CSS marker ${appJsMarker} not found in src/client/`);
}
appJsSource = appJsSource.replace(appJsMarker, () => JSON.stringify(workspaceCss));

// Compact GLSL shader template strings (preserve preprocessor newlines while stripping comments & indentation)
appJsSource = appJsSource.replace(
  /(const (?:VERT_SRC|SCENE_FRAG|BLOOM_H_FRAG|BLOOM_V_FRAG|COMPOSITE_FRAG|PLANT_VERT|PLANT_FRAG) = `)([\s\S]*?)(`;)/g,
  (_m, head, body, tail) => {
    const compacted = body
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n")
      .map(line => line.replace(/\/\/[^\n]*/g, "").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join("\n");
    return `${head}${compacted}${tail}`;
  }
);

appJsSource = esbuild.transformSync(appJsSource, {
  loader: "js",
  minify: true,
  legalComments: "none",
  target: "es2022"
}).code;

const appJsPath = path.join(ROOT, "public", "app.js");
fs.writeFileSync(appJsPath, appJsSource, "utf8");

// Enforce zero prohibited model-string leak or .innerHTML in frontend artifacts at build time
for (const [label, content] of [
  ["src/client/workspace.css", workspaceCss],
  ["public/index.html", syncedIndexHtml],
  ["public/app.js", appJsSource]
]) {
  if (/flash/i.test(content)) {
    throw new Error(`Prohibited substring detected in frontend build artifact: ${label}`);
  }
}
if (/\.innerHTML\b/.test(appJsSource)) {
  throw new Error("Prohibited .innerHTML detected in public/app.js");
}

// 3. Read PWA static assets for Quick Edit self-contained bundle
const manifestSource = fs.readFileSync(path.join(ROOT, "public", "manifest.webmanifest"), "utf8");
const swSource = fs.readFileSync(path.join(ROOT, "public", "sw.js"), "utf8");

function stripModuleDirectives(source, filename) {
  let out = source;
  out = out.replace(/^import\s+[\s\S]*?from\s+["']\.\/[^"']+["'];?\s*\n?/gm, "");
  out = out.replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, "");
  if (filename === "src/worker.js") {
    const replacements = [
      ["const EMBEDDED_APP_JS = null;", () => `const EMBEDDED_APP_JS = ${JSON.stringify(appJsSource)};`],
      ["const EMBEDDED_MANIFEST_JSON = null;", () => `const EMBEDDED_MANIFEST_JSON = ${JSON.stringify(manifestSource)};`],
      ["const EMBEDDED_SW_JS = null;", () => `const EMBEDDED_SW_JS = ${JSON.stringify(swSource)};`]
    ];
    for (const [marker, fn] of replacements) {
      if (!out.includes(marker)) {
        throw new Error(`Build marker not found in ${filename}: ${marker}`);
      }
      out = out.replace(marker, fn);
    }
  }
  return `// === ${filename} ===\n${out.trim()}\n`;
}

const chunks = [
  `// ChatDOG v${PKG.version} — Self-contained Cloudflare Quick Edit Worker Bundle`,
  "// Generated by `npm run build` from modular `src/*`, `src/client/*`, and `public/*`",
  ""
];

for (const rel of SRC_FILES) {
  const full = path.join(ROOT, rel);
  const raw = fs.readFileSync(full, "utf8");
  chunks.push(stripModuleDirectives(raw, rel));
}

const distDir = path.join(ROOT, "dist");
fs.mkdirSync(distDir, { recursive: true });
const outFile = path.join(distDir, "quick-edit-worker.js");
const bundle = chunks.join("\n");
fs.writeFileSync(outFile, bundle, "utf8");

// Enforce zero secret/API-key leaks across all tracked sources, config, and compiled artifacts
const SECRET_LEAK_PATTERNS = [
  { label: "Google AI / GCP API Key (AIza...)", re: /AIza[0-9A-Za-z_-]{25,}/ },
  { label: "Private Key Block", re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { label: "Hardcoded GEMINI_API_KEY literal", re: /GEMINI_API_KEY\s*[:=]\s*["'][A-Za-z0-9_-]{20,}["']/ },
  { label: "Hardcoded TURNSTILE_SECRET literal", re: /TURNSTILE_SECRET\s*[:=]\s*["'][A-Za-z0-9_-]{20,}["']/ }
];
const secretScanTargets = [
  ...SRC_FILES,
  ...CLIENT_MODULES,
  "src/client/workspace.css",
  "public/index.html",
  "public/app.js",
  "public/sw.js",
  "dist/quick-edit-worker.js",
  "wrangler.jsonc"
];
for (const rel of secretScanTargets) {
  const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
  for (const { label, re } of SECRET_LEAK_PATTERNS) {
    if (re.test(text)) {
      throw new Error(`SECURITY BLOCK: Potential ${label} detected in ${rel}!`);
    }
  }
}

// Syntax-check all modular backend sources, compiled frontend app.js, service worker, and Quick Edit bundle
const filesToCheck = [...SRC_FILES, "public/app.js", "public/sw.js", "dist/quick-edit-worker.js"];
for (const rel of filesToCheck) {
  execFileSync(process.execPath, ["--check", path.join(ROOT, rel)], { stdio: "inherit" });
}

const stats = fs.statSync(outFile);
console.log(
  `Built public/app.js (${(Buffer.byteLength(appJsSource) / 1024).toFixed(1)} KB) + dist/quick-edit-worker.js (${(stats.size / 1024).toFixed(1)} KB) — all syntax checks passed.`
);
