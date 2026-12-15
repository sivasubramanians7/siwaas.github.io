import { validate, cutoff, generate } from "./news.js";
import fs from "node:fs";
import assert from "node:assert/strict";
let prior = [];
for (let f of fs.readdirSync("editions").sort()) {
  let e = JSON.parse(fs.readFileSync("editions/" + f));
  validate(e, prior);
  prior.push(...e.stories);
}
assert.equal(cutoff(Date.parse("2026-12-15T04:59Z")), "2026-12-14");
let e = JSON.parse(fs.readFileSync("editions/2026-12-15.json"));
assert.throws(() => validate(e, prior));
let s = e.stories[0];
assert.throws(() =>
  validate({ ...e, stories: [{ ...s, time: "2026-12-15T05:00Z" }] }),
);
s.scores = [9, 7, 8, 9, 8];
s.evidence = "18:00 GMT";
global.fetch = async (url) =>
  url.includes("api.openai.com")
    ? Response.json({
        status: "completed",
        output: [
          {
            type: "web_search_call",
            status: "completed",
            action: { sources: s.links.map((url) => ({ url })) },
          },
          {
            type: "message",
            content: [{ text: JSON.stringify({ ...e, complete: true }) }],
          },
        ],
      })
    : new Response("ok");
assert.equal((await generate(e.date, [])).stories.length, 1);
import { generateKeyPairSync } from "node:crypto";
delete process.env.GITHUB_ENV;
process.env.GOOGLE_SERVICE_ACCOUNT_JSON = JSON.stringify({
  client_email: "test@example.org",
  private_key: generateKeyPairSync("rsa", {
    modulusLength: 2048,
  }).privateKey.export({ format: "pem", type: "pkcs8" }),
});
let sent = 0;
global.fetch = async (url, { body }) => {
  if (url.includes("oauth2")) return Response.json({ access_token: "mock" });
  if (url.includes("resend")) {
    assert(JSON.parse(body).text.includes("Measured users 20"));
    sent++;
    return Response.json({});
  }
  return Response.json({
    rows: [
      {
        dimensionValues: [{ value: "sample" }],
        metricValues: [20, 33, 10, 240].map((value) => ({ value })),
      },
    ],
  });
};
await import("./report.js");
assert(sent > 0);
