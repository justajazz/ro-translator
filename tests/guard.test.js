import { test } from "node:test";
import assert from "node:assert/strict";
import { createBusyGuard, loadWithRetry } from "../js/guard.js";

test("a busy key ignores a second call until the first finishes", async () => {
  const guard = createBusyGuard();
  let runs = 0;
  let release;
  const slow = () => new Promise((r) => { runs++; release = r; });
  const first = guard.run("full:t1", slow);
  const second = await guard.run("full:t1", slow);
  assert.equal(second, undefined);
  assert.equal(runs, 1);
  release("done");
  assert.equal(await first, "done");
  await guard.run("full:t1", async () => { runs++; });
  assert.equal(runs, 2);
});

test("a failed import is retried with a fresh URL", async () => {
  const seen = [];
  const importer = async (spec) => {
    seen.push(spec);
    if (seen.length === 1) throw new TypeError("Failed to fetch module");
    return { default: "SDK" };
  };
  const mod = await loadWithRetry(importer, "@anthropic-ai/sdk", "https://esm.sh/@anthropic-ai/sdk@1.14.0");
  assert.equal(mod.default, "SDK");
  assert.equal(seen[0], "@anthropic-ai/sdk");
  assert.match(seen[1], /^https:\/\/esm\.sh\/@anthropic-ai\/sdk@1\.14\.0\?r=\d+$/);
});
