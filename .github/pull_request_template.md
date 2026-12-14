## Summary
- Describe what changed or what bug was fixed.

## Verification Checklist
- [ ] `npm run build` rebuilt `public/app.js` and `dist/quick-edit-worker.js` cleanly
- [ ] `npm test` passed all suites with zero skipped/failing tests
- [ ] `npx wrangler deploy --dry-run` passed
- [ ] Version bumped consistently across `package.json`, `public/sw.js`, and `public/index.html` (if releasing)
- [ ] AI models remain strictly on Google AI Studio Free-Tier (`$0` cost)
- [ ] GitHub Actions `verify-code` workflow passed on this PR before merge
