// Rebuild the Previous/Next post navigation on every article page so the
// chain always matches the order of the blog listing.
//
// Run from anywhere:  node tools/rebuild-post-nav.mjs
//
// Add or remove an article, then run this once: every post page gets the
// correct neighbours, with a Next box only when a following article exists.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = path.join(ROOT, "blog/index.html");

if (!fs.existsSync(BLOG)) {
  console.error("blog/index.html not found");
  process.exit(1);
}

const blogHtml = fs.readFileSync(BLOG, "utf8");
const order = [...blogHtml.matchAll(/<h2 class="entry-title"><a href="\/([^/"]+)\/"/g)].map(
  (m) => m[1],
);

const posts = [];
for (const slug of order) {
  const file = path.join(ROOT, slug, "index.html");
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  const titleMatch = html.match(/<h1 class="entry-title">([\s\S]*?)<\/h1>/);
  if (!titleMatch) continue;
  posts.push({ file, slug, title: titleMatch[1].trim(), html });
}

if (!posts.length) {
  console.error("no article pages found");
  process.exit(1);
}

const styleMatch = posts
  .map((p) => p.html.match(/<style id="xt44-post-nav-css">[\s\S]*?<\/style>/))
  .find(Boolean);
if (!styleMatch) {
  console.error("xt44 post nav style not found");
  process.exit(1);
}
const STYLE = styleMatch[0];

function item(post, kind) {
  const isNext = kind === "next";
  return (
    `<a class="xt44-post-nav__item xt44-post-nav__${kind}" href="/${post.slug}/">` +
    `<span class="xt44-post-nav__label">` +
    (isNext
      ? `Next Post <span aria-hidden="true">&rarr;</span>`
      : `<span aria-hidden="true">&larr;</span> Previous Post`) +
    `</span>` +
    `<span class="xt44-post-nav__title">${post.title}</span>` +
    `</a>`
  );
}

for (let i = 0; i < posts.length; i++) {
  const post = posts[i];
  const previous = i > 0 ? posts[i - 1] : null;
  const next = i < posts.length - 1 ? posts[i + 1] : null;

  let nav = "";
  if (previous || next) {
    const single = !previous || !next ? " is-single" : "";
    nav =
      STYLE +
      `<nav class="xt44-post-nav${single}" aria-label="Post navigation">` +
      (previous ? item(previous, "prev") : "") +
      (next ? item(next, "next") : "") +
      `</nav>`;
  }

  let html = post.html;
  const existing =
    /<style id="xt44-post-nav-css">[\s\S]*?<\/style>\s*<nav class="xt44-post-nav[\s\S]*?<\/nav>/;
  if (existing.test(html)) {
    html = html.replace(existing, nav);
  } else if (nav) {
    html = html.replace(
      "</div><!-- .entry-content -->",
      "\n" + nav + "</div><!-- .entry-content -->",
    );
  }
  fs.writeFileSync(post.file, html, "utf8");
  console.log(`${post.slug} | prev: ${previous?.slug ?? "-"} | next: ${next?.slug ?? "-"}`);
}
