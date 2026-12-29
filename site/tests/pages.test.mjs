import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import data from "../src/data/resume.public.json" with { type: "json" };

for (const path of ["index.html", "print/index.html"]) {
  const file = new URL("../dist/" + path, import.meta.url);
  test(
    path + " static navigation and content",
    { skip: existsSync(file) ? false : "Build first" },
    () => {
      const html = readFileSync(file, "utf8");
      assert.doesNotMatch(html, /astro-island|<!--|tabindex="-1"/);
      assert.equal(html.match(/<h1>/g)?.length, 1);
      assert.match(html, /rel="icon" href="\/favicon.svg"/);
      assert.ok(existsSync(new URL("../dist/favicon.svg", import.meta.url)));
      assert.doesNotMatch(html, /English · Professional/);
      assert.ok(!("languages" in data));
      assert.doesNotMatch(html, /Completed a comprehensive program/);
      assert.match(html, /http-equiv="Content-Security-Policy"/);
      assert.match(html, /name="referrer" content="no-referrer"/);
      assert.doesNotMatch(html, /<script\s[^>]*src=/i);
      assert.match(html, /<a href="#main"[^>]*>Skip to content/);
      for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
        assert.ok(html.includes('id="' + target + '"'), target);
      }
      for (const [, src] of html.matchAll(
        /(?:src|rel="stylesheet" href)="([^"]+)"/g,
      )) {
        assert.ok(
          src.startsWith("/") &&
            existsSync(new URL("../dist" + src, import.meta.url)),
          src,
        );
      }
      const text = html
        .replace(/<[^>]*>/g, " ")
        .replaceAll("&amp;", "&")
        .replaceAll("&quot;", '"')
        .replace(/\s+/g, " ");
      for (const job of data.work) {
        for (const value of [
          job.name,
          job.position,
          job.summary,
          ...job.highlights,
        ])
          assert.ok(text.includes(value), value);
      }
      for (const edu of data.education) {
        assert.ok(!("summary" in edu));
        for (const value of [edu.institution, edu.studyType, edu.area]) assert.ok(text.includes(value), value);
      }
      for (const cert of data.certificates) assert.ok(html.includes(cert.url));
      for (const skill of data.skills)
        for (const keyword of skill.keywords)
          assert.ok(text.includes(keyword), keyword);
      if (path === "index.html") {
        assert.match(html, /href="\/print\/"/);
        assert.match(html, /id="theme-switch"/);
        assert.doesNotMatch(html, /<select/);
        assert.equal(html.match(/<script>/g)?.length, 3);
        assert.ok(text.includes(data.basics.summary));
        assert.equal(
          html.match(/<details class="disclosure /g)?.length,
          data.work.length,
        );
      } else {
        assert.doesNotMatch(html, /<details>|<img/);
        assert.match(html, /id="cv-print"/);
        assert.match(html, /class="cv-contacts"/);
        assert.ok(text.includes(data.basics.email));
        assert.ok(text.includes("linkedin.com/in/kasup"));
        assert.ok(text.includes("github.com/kasupsri"));
        assert.equal(html.match(/<script>/g)?.length, 1);
        assert.ok(text.includes(data.basics.summary));
      }
    },
  );
}
