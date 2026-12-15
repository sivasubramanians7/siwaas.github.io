import fs from "node:fs";
import * as icons from "simple-icons";
const read = (p) => JSON.parse(fs.readFileSync(p));
const config = read("config.json"),
  base = (process.env.SITE_URL || config.base).replace(/\/?$/, "/"),
  ga = process.env.GA_ID || config.measurement;
const editions = fs
  .readdirSync("editions")
  .filter((f) => f.endsWith(".json"))
  .sort()
  .reverse()
  .map((f) => read("editions/" + f));
const latest = editions[0],
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
function write(path, data) {
  fs.mkdirSync("dist/" + path.split("/").slice(0, -1).join("/"), {
    recursive: true,
  });
  fs.writeFileSync("dist/" + path, data);
}
for (let f of ["mark.svg", "style.css", "app.js"]) write(f, fs.readFileSync(f));
const wave = Array.from({ length: 54 }, (_, i) => {
  let points = [];
  for (let x = 0; x <= 540; x += 2) {
    let y =
      158 +
      (i - 27) * 2.1 +
      Math.sin(x / 68 + i * 0.047) * Math.sin(x / 260) * 84 +
      Math.sin(x / 36 + i * 0.016) * 18;
    points.push(x + "," + y.toFixed(1));
  }
  return '<polyline points="' + points.join(" ") + '"/>';
}).join("");
write(
  "wave.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 310" preserveAspectRatio="none"><linearGradient id="g"><stop stop-color="#99ffd0" stop-opacity="0"/><stop offset=".5" stop-color="#83e7be"/><stop offset=".83" stop-color="#95ffca"/><stop offset="1" stop-color="#99ffd0" stop-opacity="0"/></linearGradient><g fill="none" stroke="url(#g)" stroke-width=".75">' +
    wave +
    "</g></svg>",
);
const icon = (d) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="' +
  d +
  '"/></svg>';
const share = icon("M9 8V4H4v16h16V10M12 12 21 3M14 3h7v7");
const social = (name) => icons["si" + name]?.svg || "";
const names = [
  "Linkedin",
  "X",
  "Facebook",
  "Whatsapp",
  "Telegram",
  "Reddit",
  "Threads",
  "Bluesky",
];
const sym = (n) =>
  n === "Linkedin"
    ? "<b>in</b>"
    : social(n).replace("<svg ", '<svg fill="currentColor" ');
const fmt = (v, opt) =>
  new Date(v).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...opt });
const day = (v) => fmt(v, { day: "numeric", month: "short", year: "numeric" });
const clock = (v) =>
  fmt(v, { hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase();
const index = editions.flatMap((e) =>
  e.stories.map((s) => ({ ...s, date: e.date })),
);
const pages = {
  About:
    "Each day at 10:30 AM IST we close a 24-hour window. AI-assisted research checks original announcements, combines overlapping coverage and ranks changes by impact, novelty, relevance, business significance and access. We publish at most five stories. Send corrections through Contact.",
  Privacy:
    "This site is hosted on GitHub Pages. Hosting providers may process access logs. " +
    (ga
      ? "With your permission Google Analytics uses cookies to measure visits, approximate geography, referrals, devices, reading time and link clicks. Aggregate reports go to the publisher by email. Your choice is saved on this device. Change it below."
      : "Audience analytics are currently disabled.") +
    " Following external links or sharing opens services with their own privacy policies.",
  Disclaimer:
    "Summaries may be generated with AI and may contain errors. Check the original sources before acting. Links do not imply affiliation or endorsement. Follow the original licenses, copyright rules and terms when using referenced resources.",
  Copyright:
    "Original articles and branding belong to AI Daily Brief. Referenced materials and trademarks belong to their owners. Source code licensing is described in the repository.",
  Contact: config.contact
    ? "Email " +
      config.contact +
      " for corrections, feedback or copyright questions."
    : "For public feedback and corrections, open an issue in the project repository. Please omit private information.",
};
const urls = [];
function page(
  path,
  title,
  body,
  desc = "The most significant AI developments of the last 24 hours.",
  article,
) {
  const root = "../".repeat(path.split("/").length - 1) || "./";
  urls.push(base + path);
  let brand =
    '<a class="brand" href="@"><img alt="" src="@mark.svg">AI Daily Brief</a>';
  let html = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · AI Daily Brief</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${base + path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${base + path}"><meta property="og:type" content="${article ? "article" : "website"}"><link rel="icon" href="@mark.svg"><link rel="alternate" type="application/rss+xml" href="@feed.xml"><link rel="stylesheet" href="@style.css"><script defer src="@app.js"></script></head>
<body><header><nav>${brand}<div class="links">${["Today", "Archive", "About"]
    .map((n) => {
      let p = n === "Today" ? "" : n.toLowerCase() + "/";
      return (
        '<a class="' +
        (p === path ? "active" : "") +
        '" href="@' +
        p +
        '">' +
        n +
        "</a>"
      );
    })
    .join(
      "",
    )}</div><div class="actions"><button aria-label="Search" id="search">${icon("M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6")}</button><a aria-label="RSS feed" href="@feed.xml">${icon("M4 4a16 16 0 0 1 16 16M4 11a9 9 0 0 1 9 9M5 18a1 1 0 1 0 0 2a1 1 0 0 0 0-2")}</a><button class="menu" aria-label="Menu">☰</button></div></nav></header>
<main>${body}</main><footer><div class="row">${brand}<div class="links">${Object.keys(
    pages,
  )
    .map((n) => '<a href="@' + n.toLowerCase() + '/">' + n + "</a>")
    .join("")}</div></div>
<div class="row"><span>© ${latest.date.slice(0, 4)} AI Daily Brief. All rights reserved.</span><div class="actions">${Object.entries(
    config.profiles,
  )
    .map(
      ([n, u]) =>
        '<a href="' +
        esc(u) +
        '" aria-label="' +
        n +
        '">' +
        (sym(n) || n) +
        "</a>",
    )
    .join(
      "",
    )}<a href="@feed.xml">RSS ↗</a><button data-share="">Share ${share}</button></div></div>${process.env.COUNT ? "Visitors yesterday · " + Number(process.env.COUNT) : ""}
<div id="consent" hidden>Allow Google Analytics cookies for audience statistics? <button class="pill" id="yes">Allow</button> <button class="pill" id="no">Decline</button></div></footer>
<dialog><div class="row"><strong id="label"></strong><button aria-label="Close" id="close">✕</button></div><div id="panel"></div></dialog>
<template id="sharing"><div class="social">${names.map((n) => '<a target="_blank" rel="noopener noreferrer">' + sym(n) + " " + n + "</a>").join("")}<a>Email</a></div><div class="actions"><button class="pill" id="copy">Copy link</button><button id="native">More options</button></div></template></body></html>`;
  write(
    path + "index.html",
    html
      .replace(
        /href="@([^"]*)"/g,
        (_, p) =>
          'href="@' + p + (!p || p.endsWith("/") ? "index.html" : "") + '"',
      )
      .replaceAll('href="@', 'href="' + root)
      .replaceAll('src="@', 'src="' + root)
      .replace(
        "</head>",
        '<script type="application/json" id="data">' +
          JSON.stringify({ index, root, base, ga, schema: article }).replaceAll(
            "<",
            "\\u003c",
          ) +
          "</script></head>",
      ),
  );
}
function story(s, i, single = false) {
  let link = "stories/" + s.slug + "/",
    tag = single ? "h1" : "h2";
  return `<article class="story"><span class="number">${String(i + 1).padStart(2, "0")}</span><div><div class="meta"><b>${esc(s.org)}</b><span class="tag">${esc(s.category)}</span><time>${day(s.time)} · ${clock(s.time)} IST</time></div><${tag}><a href="@${link}">${esc(s.title)}</a></${tag}><p>${esc(s.summary)}</p><h3>Why it matters</h3><p>${esc(s.impact)}</p><h3>Availability</h3><p>${esc(s.access)}</p><div class="row"><div class="sources">${s.links.map((u) => '<a target="_blank" rel="noopener" href="' + esc(u) + '">' + new URL(u).hostname.replace(/^www\\./, "") + (u.endsWith("rss.xml") ? " RSS" : "") + " ↗</a>").join("")}</div><button data-share="${link}">Share ${share}</button></div></div></article>`;
}
function edition(e, i, home) {
  let end = Date.parse(e.date + "T05:00Z"),
    n = e.stories.length;
  page(
    home ? "" : "archive/" + e.date + "/",
    day(e.date),
    `<section class="hero"><img src="@wave.svg" alt=""><div class="tag"><span class="dot"></span>${fmt(e.date, { dateStyle: "full" })}</div><h1>AI Daily Brief</h1><p>The AI developments that matter most.</p></section><div class="bar row"><div><b>${n} verified development${n === 1 ? "" : "s"}</b> · Updated ${clock(e.published)} IST<small>${day(end - 86400000)}, 10:30 AM – ${day(end)}, 10:30 AM IST</small>${home ? '<small id="late" hidden>New edition overdue · Showing the last verified edition</small>' : ""}</div><button data-share="archive/${e.date}/">Share edition ${share}</button></div>
${n ? e.stories.map((s, j) => story(s, j)).join("") + '<aside><div class="tag">The biggest development</div><p>' + esc(e.verdict) + "</p></aside>" : "<p>No significant AI developments met our verification criteria during this 24-hour period.</p>"}
<div class="row">${editions[i + 1] ? '<a href="@archive/' + editions[i + 1].date + '/">← Previous edition</a>' : ""}<a href="@archive/">Browse archive →</a>${i ? '<a href="@archive/' + editions[i - 1].date + '/">Next edition →</a>' : ""}</div><span id="cutoff" data-time="${end}"></span>`,
  );
}
edition(latest, 0, true);
editions.forEach((e, i) => {
  edition(e, i, false);
  e.stories.forEach((s, j) =>
    page(
      "stories/" + s.slug + "/",
      s.title,
      story(s, j, true) +
        '<a href="@archive/' +
        e.date +
        '/">Full edition →</a>',
      s.summary,
      true,
    ),
  );
});
for (let [n, p] of Object.entries(pages))
  page(
    n.toLowerCase() + "/",
    n,
    '<section class="page"><h1>' +
      n +
      "</h1><p>" +
      esc(p) +
      "</p>" +
      (n === "Contact" && !config.contact
        ? '<a href="https://github.com/sivasubramanians7/siwaas.github.io/issues">GitHub issues ↗</a>'
        : "") +
      "</section>",
  );
page(
  "archive/",
  "Archive",
  '<section class="page"><h1>Archive</h1><div id="archive"></div><h3>All editions</h3>' +
    editions
      .map(
        (e) =>
          '<p><a href="@archive/' +
          e.date +
          '/">' +
          day(e.date) +
          " · " +
          e.stories.length +
          " stories →</a></p>",
      )
      .join("") +
    "</section>",
);
write(
  "feed.xml",
  '<rss version="2.0"><channel><title>AI Daily Brief</title><link>' +
    base +
    "</link><description>Daily AI news</description>" +
    index
      .slice(0, 50)
      .map(
        (s) =>
          "<item><title>" +
          esc(s.title) +
          "</title><link>" +
          base +
          "stories/" +
          s.slug +
          "/</link><description>" +
          esc(s.summary) +
          "</description></item>",
      )
      .join("") +
    "</channel></rss>",
);
write(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + base + "sitemap.xml",
);
write(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + u + "</loc></url>").join("") +
    "</urlset>",
);
