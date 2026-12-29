import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
const dist = new URL("../dist/", import.meta.url);
const read = path => readFileSync(new URL(path, dist), "utf8");

test("release artifact contains only expected public files and safe script policy", () => {
  const files = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter(file => file.isFile())
    .map(file => file.parentPath.slice(dist.pathname.length) + "/" + file.name)
    .map(file => file.replace(/^\//, ""));
  const allowed = /^(index\.html|print(?:\/index)?\.html|CNAME|robots\.txt|sitemap\.xml|THIRD-PARTY-NOTICES\.txt|favicon\.svg|assets\/images\/profile\.jpg|_astro\/[a-zA-Z0-9_.-]+\.(css|svg))$/;
  for (const file of files) assert.match(file, allowed, file);
  assert.equal(read("CNAME").trim(), "kasup.dev");
  assert.equal(read("print.html"), read("print/index.html"));
  assert.match(read("print.html"), /name="robots" content="noindex"/);
  for (const path of ["index.html", "print/index.html", "print.html"]) {
    const html = read(path);
    const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
    assert.ok(policy);
    assert.ok(html.indexOf("Content-Security-Policy") < html.indexOf("<script>"));
    assert.match(policy, /default-src 'none'/);
    assert.match(policy, /connect-src 'none'/);
    assert.match(policy, /form-action 'none'/);
    assert.doesNotMatch(policy.split("; ").find(d => d.startsWith("script-src")), /unsafe-inline|unsafe-eval/);
    for (const [, script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const hash = createHash("sha256").update(script.replace(/\r\n?/g, "\n")).digest("base64");
      assert.ok(policy.includes(`'sha256-${hash}'`));
    }
    assert.doesNotMatch(html, /<script\s[^>]*src=|\son(?:click|load|error)=/i);
  }
});
