# siwaas.github.io
This is my GitHub pages site!

## AI Daily Brief

Use Node 22 or newer. Run `npm ci`, `npm test`, then `npm run build`. Open dist/index.html directly. Run `node browser.js` for the Chrome smoke test with locally installed Chrome. The static generator is plain JavaScript. It writes dist from editions, config.json, app.js, style.css and mark.svg. Only the source is versioned.

### Publishing

1. Review config.json. Set base to the actual Pages URL including its project path. Add public profile links under profiles using keys such as Linkedin, X, Instagram, Facebook, Youtube, Github, Threads, Bluesky, Telegram. Set contact to a public address or leave blank for GitHub Issues.
2. Push these sources to main when ready. In GitHub Pages choose GitHub Actions. Allow the workflow to write edition commits to main. Run AI Daily Brief manually in publish mode for the existing edition. This publishes publicly.
3. Configure repository Actions secrets. Never commit credentials.
   - OPENAI_API_KEY for web research. Set project spending alerts. Each run can use up to two Responses requests per missing edition, with 15 tool calls per request. Optional variable MODEL defaults to gpt-6.3-astra. Research costs depend on usage.
   - GA4_PROPERTY_ID (numeric) and GOOGLE_SERVICE_ACCOUNT_JSON (full JSON for a dedicated service account with Viewer access). Enable Google Analytics Data API and use an India time zone GA4 property. Set public Actions variable GA_ID to the G- measurement ID. Review privacy wording, provider retention settings and consent requirements before enabling. Only opted-in traffic is counted. Unavailable referral data may appear as direct. Recent GA data may change after processing.
   - RESEND_API_KEY, EMAIL_FROM (verified sender) and REPORT_EMAIL (the requested private recipient). The address belongs in the secret only. The report mode sends real email. No real report is sent by npm test.
4. Optional SITE_URL variable overrides base. Check sharing links and RSS after deployment. Manual research mode creates the most recent closed edition if missing. Daily research starts at 05:00 UTC and covers the preceding day ending at 10:30 IST, excluding the upper bound. Scheduling can be delayed. Additional research runs check for missing editions at 06:37, 09:37, and 13:37 UTC. Research also attempts to recover the previous edition if it is missing. Report mode at 05:15 UTC sends yesterday's data, with previous-week and previous-month summaries on Mondays and the first. This build also displays yesterday's measured user count. A later ordinary build clears the counter until reporting runs again.
5. Review workflow logs and source evidence. Timestamp interpretation and semantic deduplication depend on the search model. Validation checks the time range, scores, consulted links, repeated headlines and primary URLs. It cannot independently establish every first disclosure. To correct an edition edit its JSON, test, then run publish. Failed research preserves the prior deployment. Failure alerts require working Resend credentials. Avoid exposing private details in public GitHub issues.

Browser tests use the first edition's Skydive story. API tests use mocks. Live integrations require separate verification.
