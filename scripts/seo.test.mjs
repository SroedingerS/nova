import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { guideArticles } from "../src/guide-data.ts";
import { advanceFlight } from "../src/flight-motion.ts";
import { foldGeometry } from "../src/fold-geometry.ts";
const read = (path) => readFileSync("dist/" + path, "utf8");
const root = "https://sroedingers.github.io/nova/";
test("canonical pages, sitemap and social previews agree with static HTML", () => {
  const paths = [
    "",
    "guide/",
    ...guideArticles.map((a) => "guide/" + a.id + "/"),
  ];
  const sitemap = Array.from(
    read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g),
    (m) => m[1],
  );
  assert.deepEqual(
    sitemap,
    paths.map((p) => root + p),
  );
  const guide = read("guide/index.html");
  const titles = new Set(),
    descriptions = new Set();
  for (const path of paths) {
    const html = read(path + "index.html").replace(/\s+/g," ");
    assert.equal((html.match(/<h1\b/g) || []).length, 1, path);
    assert.ok(
      html.includes('rel="canonical" href="' + root + path + '"'),
      path,
    );
    assert.ok(
      html.includes('property="og:url" content="' + root + path + '"'),
      path,
    );
    assert.ok(
      html.includes('property="og:image" content="' + root + 'nova-share.jpg"'),
      path,
    );
    const title = html.match(/<title>(.+?)<\/title>/)?.[1];
    const description = html.match(
      /name="description"\s+content="([^"]+)"/,
    )?.[1];
    assert.ok(
      title &&
        description &&
        html.includes('property="og:title" content="' + title + '"') &&
        html.includes(
          'property="og:description" content="' + description + '"',
        ),
      path,
    );
    titles.add(title);
    descriptions.add(description);
    const data = JSON.parse(
      html.match(
        /<script type="application\/ld\+json"[^>]*>([\s\S]+?)<\/script>/,
      )[1],
    );
    assert.equal((data["@graph"]?.[0] ?? data).url, root + path);
    if (path.startsWith("guide/") && path !== "guide/") {
      assert.ok(guide.includes('href="/nova/' + path + '"'), path);
      assert.ok(
        html.includes("<ol>") && html.includes('class="guide-page topic"'),
        path,
      );
    }
    assert.ok(
      !html.includes("<!--app-html-->") && !html.includes("noindex"),
      path,
    );
  }
  assert.equal(titles.size, paths.length);
  assert.equal(descriptions.size, paths.length);
  assert.ok(read("open/index.html").includes("noindex"));
  assert.ok(read("404.html").includes("noindex"));
});
test("jumping or reversing the scroll cannot reverse or accelerate the plane past its limit", () => {
  for (const [w, h] of [
    [320, 640],
    [1864, 928],
    [3840, 2160],
  ]) {
    let p = 0,
      v = 0.45;
    for (const input of [8, 100, 15000, -15000, 100000, -10000, 0]) {
      for (let i = 0; i < 60; i++) {
        const frame = advanceFlight(p, v, input, i === 2 ? 0.2 : 1 / 60, w, h);
        assert.ok(
          frame.phase > p &&
            frame.speed * Math.max(frame.rx, frame.ry) <= 530.0001,
        );
        assert.ok((frame.phase - p) * Math.max(frame.rx, frame.ry) < 18.1);
        p = frame.phase;
        v = frame.speed;
      }
    }
  }
});
test("both ends of the page fold stay attached across font sizes and aspect ratios", () => {
  for (const [w, h] of [
    [254, 690],
    [410, 480],
    [306, 790],
  ]) {
    for (let i = 0; i <= 100; i++) {
      const g = foldGeometry(i / 100, w, h);
      const [a, b, c, d, e, f] = g.transform
        .slice(7, -1)
        .split(",")
        .map(Number);
      const xs = Array.from(g.front.matchAll(/([\d.e+-]+)px/g), (m) =>
        Number(m[1]),
      );
      assert.equal(xs.length, 2);
      for (const [x, y] of [
        [xs[0], 0],
        [xs[1], h],
      ]) {
        assert.ok(
          Math.abs(a * x + c * y + e - x) < 1e-6 &&
            Math.abs(b * x + d * y + f - y) < 1e-6,
        );
      }
    }
  }
});
