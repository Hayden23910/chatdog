# ChatDOG Workspace Rules

1. **Always update BOTH GitHub Version and Cloudflare Version on every update (via Pull Request + GitHub Actions verification)**:
   - Rebuild & verify before pushing: `npm test && npx wrangler deploy --dry-run`.
   - Bump `version` consistently across `package.json`, `public/sw.js`, and `public/index.html`, ensure `public/app.js` and `dist/quick-edit-worker.js` are rebuilt and staged, commit to a feature/fix branch (not directly to `main`), push the branch, and open a Pull Request (`gh pr create --base main`).
   - Wait for the GitHub Actions CI workflow (`.github/workflows/ci-verify.yml`) on the Pull Request to pass (`gh pr checks --watch`), then merge the Pull Request into `main` (`gh pr merge --squash --delete-branch`) and pull `main`.
   - Immediately publish a matching GitHub Release version tag on the merged `main` commit:
     `gh release create "v$(node -p "require('./package.json').version")" --target "$(git rev-parse HEAD)" --latest --title "v$(node -p "require('./package.json').version") — <short summary>" --generate-notes`
   - Wait for and verify **all three**:
     1. **GitHub**: `main` branch synced via merged PR + new `vX.Y.Z` GitHub Release marked `Latest` (`gh release list`).
     2. **Cloudflare**: Cloudflare Workers Builds completed (`build_outcome === "success"`) and deployed a new live Worker Version on `chatdog`.
     3. **GitHub Actions Post-Release Check**: Post-release workflow (`verify-code` + `post-release-live-verify`) completed with `conclusion === "success"`.
2. **Local Preview Server**:
   - Whenever code changes and a local preview daemon (`node scripts/dev.mjs`) is running on `http://127.0.0.1:8787/`, restart it cleanly after the edit so local preview matches production.
3. **API Cost & Security Constraints**:
   - Keep AI usage strictly on Google AI Studio Free-Tier models ($0 cost); never modify Secrets or billing configuration without explicit user approval.
