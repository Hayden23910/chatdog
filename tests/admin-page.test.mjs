import test from "node:test";
import assert from "node:assert/strict";

import { renderAdminPage } from "../src/admin-page.js";

test("admin return link is wired for transitions without dynamic DOM insertion", async () => {
  const response = renderAdminPage("/api/app/");
  const html = await response.text();
  assert.match(
    html,
    /<div class="actions">[\s\S]*?<a class="btn-link" href="\/api\/app\/">← 返回 ChatDOG<\/a>[\s\S]*?<button id="logout"/
  );
  assert.match(html, /const returnBtn = document\.querySelector\("\.top-row \.actions \.btn-link"\)/);
  assert.match(html, /returnBtn\.addEventListener\("click"/);
  assert.doesNotMatch(html, /insertBefore\(returnBtn, logoutBtn\)/);
});
