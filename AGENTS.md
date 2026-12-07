# ChatDOG Workspace Rules

1. **Always update BOTH GitHub Version and Cloudflare Version on every update (even minor tweaks)**:
   - Rebuild & verify before pushing: `npm test && npx wrangler deploy --dry-run`.
   - Bump `version` in `package.json` (patch `+1` for small fixes/tweaks, minor/major for bigger changes), ensure `dist/quick-edit-worker.js` is rebuilt and staged, commit, and `git push origin main`.
   - Immediately publish a matching GitHub Release version tag:
     `gh release create "v$(node -p "require('./package.json').version")" --target "$(git rev-parse HEAD)" --latest --title "v$(node -p "require('./package.json').version") — <short summary>" --generate-notes`
   - Wait for and verify **both**:
     1. **GitHub**: `main` branch synced + new `vX.Y.Z` GitHub Release marked `Latest` (`gh release list`).
     2. **Cloudflare**: Cloudflare Workers Builds completed (`build_outcome === "success"`) and deployed a new live Worker Version on `chatdog`.
2. **Local Preview Server**:
   - Whenever code changes and a local preview daemon (`node scripts/dev.mjs`) is running on `http://127.0.0.1:8787/`, restart it cleanly after the edit so local preview matches production.
3. **API Cost & Security Constraints**:
   - Keep AI usage strictly on Google AI Studio Free-Tier models ($0 cost); never modify Secrets or billing configuration without explicit user approval.
