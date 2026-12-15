import { createSign } from "node:crypto";
import fs from "node:fs";
const env = process.env;
async function post(url, body, headers = {}) {
  let res = await fetch(url, { method: "POST", headers, body });
  if (!res.ok) throw Error(new URL(url).hostname + " HTTP " + res.status);
  return res.json();
}
const json = { "Content-Type": "application/json" };
async function mail(subject, text) {
  await post(
    "https://api.resend.com/emails",
    JSON.stringify({
      from: env.EMAIL_FROM,
      to: [env.REPORT_EMAIL],
      subject: "AI Daily Brief | " + subject,
      text,
    }),
    { ...json, Authorization: "Bearer " + env.RESEND_API_KEY },
  );
}
async function token() {
  let account = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON),
    now = Math.floor(Date.now() / 1000);
  let enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  let data =
    enc({ alg: "RS256", typ: "JWT" }) +
    "." +
    enc({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    });
  let sig = createSign("RSA-SHA256")
    .update(data)
    .sign(account.private_key, "base64url");
  return (
    await post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: data + "." + sig,
      }),
    )
  ).access_token;
}
const iso = (d) => d.toISOString().slice(0, 10);
const now = new Date(Date.now() + 19800000),
  day = (i) => iso(new Date(+now - i * 86400000));
async function report(period, start, end) {
  let auth = await token();
  async function query(dim, metrics, a = start, b = end) {
    let data = await post(
      "https://analyticsdata.googleapis.com/v1beta/properties/" +
        env.GA4_PROPERTY_ID +
        ":runReport",
      JSON.stringify({
        dateRanges: [{ startDate: a, endDate: b }],
        dimensions: dim ? [{ name: dim }] : [],
        metrics: metrics.map((name) => ({ name })),
        orderBys: [{ metric: { metricName: metrics[0] }, desc: true }],
        limit: 12,
      }),
      { ...json, Authorization: "Bearer " + auth },
    );
    return (data.rows || []).map((r) => [
      r.dimensionValues?.[0]?.value,
      ...r.metricValues.map((m) => Math.round(Number(m.value))),
    ]);
  }
  let totals = async (a, b) =>
    (
      await query(
        "",
        ["totalUsers", "screenPageViews", "newUsers", "userEngagementDuration"],
        a,
        b,
      )
    )[0] || [null, 0, 0, 0, 0];
  let [, users, views, fresh, seconds] = await totals(start, end);
  let lines = [
    period + " · " + start + " to " + end + " IST",
    "Measured users " + users,
    "Page views " + views,
    "New users " + fresh,
    "Engagement seconds per user " + Math.round(seconds / (users || 1)),
  ];
  if (period === "Daily") {
    let [, prev, pv] = await totals(day(2), day(2));
    lines.push("Previous day " + prev + " users, " + pv + " views");
  }
  for (let dim of [
    "sessionSource",
    "country",
    "region",
    "city",
    "deviceCategory",
    "browser",
    "operatingSystem",
    "newVsReturning",
    "pagePath",
    "eventName",
  ]) {
    let metric =
      dim === "pagePath"
        ? "screenPageViews"
        : dim === "eventName"
          ? "eventCount"
          : "totalUsers";
    let rows = await query(dim, [metric]);
    lines.push(
      "",
      dim + " · " + metric,
      ...rows
        .filter(([label, n]) => n >= 5 && label)
        .map(([label, n]) => label.split("?")[0] + "  " + n),
    );
  }
  lines.push(
    "",
    "Rows below five omitted. Recent data may be incomplete.",
    "Latest saved edition " +
      fs.readdirSync("editions").sort().at(-1).slice(0, 10),
    "https://analytics.google.com/analytics/web/",
  );
  await mail(period + " visitors · " + end, lines.join("\n"));
  if (period === "Daily" && env.GITHUB_ENV)
    fs.appendFileSync(env.GITHUB_ENV, "COUNT=" + users + "\n");
}
if (process.argv[2] === "alert")
  await mail(
    "Publishing failed",
    "Review " +
      env.GITHUB_SERVER_URL +
      "/" +
      env.GITHUB_REPOSITORY +
      "/actions/runs/" +
      env.GITHUB_RUN_ID,
  );
else {
  await report("Daily", day(1), day(1));
  if (now.getUTCDay() === 1) await report("Weekly", day(7), day(1));
  if (now.getUTCDate() === 1)
    await report(
      "Monthly",
      iso(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))),
      day(1),
    );
}
