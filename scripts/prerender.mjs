import { readFile, writeFile, mkdir } from "node:fs/promises";
import { html, guideHtml, topics } from "../.prerender/prerender.js";
const template = await readFile("dist/index.html", "utf8");
const release = JSON.parse(await readFile("src/release.json", "utf8"));
const metadataPattern =
  /(<script\b[^>]*\bid="nova-application"[^>]*>)([\s\S]*?)(<\/script>)/;
const metadataMatch = template.match(metadataPattern);
if (!metadataMatch) throw new Error("Application metadata missing from HTML");
const application = {
  ...JSON.parse(metadataMatch[2]),
  softwareVersion: release.version,
  downloadUrl: release.apk,
  installUrl: release.apk,
  releaseNotes: release.url,
  fileSize: `${release.size} bytes`,
};
const page = template
  .replace(
    metadataPattern,
    (_, open, _json, close) =>
      `${open}${JSON.stringify(application).replace(/</g, "\\u003c")}${close}`,
  )
  .replace("<!--app-html-->", () => html);
await writeFile("dist/index.html", page);
const root = "https://sroedingers.github.io/nova/";
const escapeHTML = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const urls = [root];
async function guidePage(slug, title, description, content) {
  const path = slug ? "guide/" + slug + "/" : "guide/";
  const url = root + path;
  urls.push(url);
  const meta = {
    "@type": slug ? "TechArticle" : "CollectionPage",
    name: title,
    description,
    url,
    inLanguage: "ru",
    image: root + "nova-share.jpg",
    about: {
      "@id": root + "#application",
      "@type": "SoftwareApplication",
      name: "Nova",
    },
  };
  if (slug) meta.headline = title;
  else
    meta.hasPart = topics.map((t) => ({
      "@type": "TechArticle",
      name: t.title,
      url: root + "guide/" + t.id + "/",
    }));
  const crumbs = [
    ["Nova", root],
    ["Инструкция", root + "guide/"],
  ];
  if (slug) crumbs.push([title, url]);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      meta,
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map(([name, item], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item,
        })),
      },
    ],
  };
  const result = template
    .replace(
      /<title>[\s\S]*?<\/title>/,
      () => "<title>" + escapeHTML(title) + "</title>",
    )
    .replace(
      /(<meta\s+(?:name="description"|property="og:description"|name="twitter:description")\s+content=")[^"]*/g,
      (_, p) => p + escapeHTML(description),
    )
    .replace(
      /(<meta\s+(?:property="og:title"|name="twitter:title")\s+content=")[^"]*/g,
      (_, p) => p + escapeHTML(title),
    )
    .replace(/https:\/\/sroedingers\.github\.io\/nova\/(?=")/g, () => url)
    .replace(
      'property="og:type" content="website"',
      () =>
        'property="og:type" content="' + (slug ? "article" : "website") + '"',
    )
    .replace(
      metadataPattern,
      () =>
        '<script type="application/ld+json">' +
        JSON.stringify(schema).replace(/</g, "\\u003c") +
        "</script>",
    )
    .replace("<!--app-html-->", () => content);
  await mkdir("dist/" + path, { recursive: true });
  await writeFile("dist/" + path + "index.html", result);
}
await guidePage(
  "",
  "Инструкция Nova — настройка плеера, читалки и библиотеки",
  "Найдите ответ по слову или вопросу. Как добавить книгу, скачать главы, выбрать голос, перенести закладки и настроить Nova на телефоне или телевизоре.",
  guideHtml,
);
for (const topic of topics) {
  if (!/^[a-z0-9-]+$/.test(topic.id)) throw Error("Invalid topic id");
  await guidePage(
    topic.id,
    topic.title +
      " — " +
      (topic.title.includes("Nova") ? "Инструкция" : "Инструкция Nova"),
    topic.intro,
    topic.html,
  );
}
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((url) => "  <url><loc>" + url + "</loc></url>").join("\n") +
    "\n</urlset>\n",
);
console.log(urls.length, "canonical pages generated");
await writeFile(
  "dist/404.html",
  page.replace(
    /(<meta\b[^>]*\bname="robots"[^>]*\bcontent=")[^"]*(")/,
    "$1noindex, follow$2",
  ),
);
console.log(
  "Static HTML rendered: content is available before JavaScript loads.",
);
