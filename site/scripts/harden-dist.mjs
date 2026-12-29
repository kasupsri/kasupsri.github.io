import { createHash } from "node:crypto";
import { copyFileSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const dist = resolve(import.meta.dirname, "../dist");
const pages = ["index.html", "print/index.html"];
const html = pages.map(page => readFileSync(resolve(dist, page), "utf8"));
const digest = script => createHash("sha256").update(script.replace(/\r\n?/g, "\n"), "utf8").digest("base64");

// Static portfolio only: no cookies, third-party scripts, forms or network APIs.
// Hash the exact emitted inline scripts, not the uncompiled source.
for (const [index, page] of pages.entries()) {
  const source = html[index];
  if (/<script\b[^>]*\bsrc\s*=/i.test(source) || /<astro-island\b/i.test(source)) {
    throw new Error(`Unexpected client script or hydration in ${page}`);
  }
  const scripts = [...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  if (scripts.length !== (page === "index.html" ? 3 : 1)) {
    throw new Error(`Unexpected inline script count in ${page}`);
  }
  const policy = [
    "default-src 'none'",
    "script-src " + scripts.map(script => `'sha256-${digest(script)}'`).join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
  const marker = '<meta charset="utf-8">';
  if (!source.includes(marker)) throw new Error(`Missing charset marker in ${page}`);
  writeFileSync(resolve(dist, page), source.replace(marker,
    marker + `<meta http-equiv="Content-Security-Policy" content="${policy}">`));
}

// Preserve old print.html bookmarks with identical CV content and its canonical/noindex metadata.
copyFileSync(resolve(dist, "print/index.html"), resolve(dist, "print.html"));

// Astro emits an unused React client bundle even without hydration. Do not ship
// that orphan artifact. Fail closed on any other unexpected JS output.
const assets = resolve(dist, "_astro");
for (const file of readdirSync(assets)) {
  if (!/\.m?js$/i.test(file)) continue;
  if (!/^client\.[a-zA-Z0-9_-]+\.js$/.test(file) || html.some(page => page.includes(file))) {
    throw new Error(`Unexpected JavaScript artifact ${file}`);
  }
  // Check styles and other text assets before removing the known orphan.
  for (const sibling of readdirSync(assets)) {
    if (sibling !== file && /\.(css|m?js|svg)$/i.test(sibling) &&
      readFileSync(resolve(assets, sibling), "utf8").includes(file)) {
      throw new Error(`Client asset is referenced by ${sibling}`);
    }
  }
  rmSync(resolve(assets, file));
}
console.log("Static Pages output hardened; legacy CV path preserved");
