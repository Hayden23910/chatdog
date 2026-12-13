import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { checkRateLimit } from "../src/rate-limit.js";

const source = readFileSync("src/client/07-chat-events-boot.js", "utf8");
const stream = source.slice(source.indexOf("async function sendChatStream"), source.indexOf("async function sendChatMessage"));
for (const ending of ["done", "eof", "disconnect"]) {
  test("chat stream ending: " + ending, async () => {
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('data: {"type":"delta","text":"你好"}\n\n'));
      },
      pull(controller) {
        if (ending === "disconnect") return controller.error(new TypeError("offline"));
        if (ending === "done") controller.enqueue(new TextEncoder().encode('data: {"type":"done"}'));
        controller.close();
      }
    });
    const send = runInNewContext(stream + "\nsendChatStream", {
      TextDecoder, fetch: async () => new Response(body)
    });
    const result = await send({}, undefined, () => {});
    assert.equal(result.reply, "你好");
    assert.equal(result.truncated, ending !== "done");
  });
}

test("full bucket keeps the oldest active counter on repeat access", () => {
  const hit = key => checkRateLimit("capacity", key, 1, 60000);
  for (let i = 0; i < 2000; i++) hit(i);
  assert.equal(hit(0).allowed, false);
  assert.equal(hit(2000).allowed, true);
});

test("service worker retires only its own outdated caches", async () => {
  const handlers = {};
  const removed = [];
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self: { addEventListener: (key, fn) => handlers[key] = fn, clients: { claim() {} } },
    caches: { keys: async () => ["other-app", "chatdog-static-old"], delete: key => removed.push(key) }
  });
  await new Promise(resolve => handlers.activate({ waitUntil: resolve }));
  assert.deepEqual(removed, ["chatdog-static-old"]);
});

test("failed logout keeps the session visible and allows retry", async () => {
  let click, notice;
  const signoutBtn = { addEventListener: (_, fn) => click = fn };
  const context = { signoutBtn, currentUser: {}, apiRequest: async () => { throw Error("offline"); },
    showToast: key => notice = key, t: key => key };
  runInNewContext(source.slice(source.indexOf("signoutBtn?.addEventListener"), source.indexOf("// Composer submit")), context);
  await click();
  assert.ok(context.currentUser);
  assert.equal(signoutBtn.disabled, false);
  assert.equal(notice, "signoutFailed");
});
