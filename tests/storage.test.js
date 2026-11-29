import "fake-indexeddb/auto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { SCRATCH_IDLE_MS, openDb } from "../js/storage.js";

const MIN = 60 * 1000;
let dbCounter = 0;
const freshDb = () => openDb(`test-${++dbCounter}`);

const turnFor = (convId, id, createdAt) => ({
  id, convId, createdAt, input: { text: id, mode: "translate", attachment: null },
  historyText: id, result: null, error: null, fullTranslation: null,
});

test("idle limit is 30 minutes", () => assert.equal(SCRATCH_IDLE_MS, 30 * MIN));

test("scratch chat is created, then continued within 30 minutes", async () => {
  const db = await freshDb();
  const t = 1_000_000;
  const first = await db.getScratch(t);
  assert.equal(first.saved, false);
  assert.equal(first.title, "New chat");
  assert.equal(first.ourLang, "ru");
  const again = await db.getScratch(t + 10 * MIN);
  assert.equal(again.id, first.id);
});

test("scratch chat starts over after 30 idle minutes and its turns are gone", async () => {
  const db = await freshDb();
  const t = 1_000_000;
  const first = await db.getScratch(t);
  await db.saveTurn(turnFor(first.id, "a", t + MIN));
  const next = await db.getScratch(t + MIN + 31 * MIN);
  assert.notEqual(next.id, first.id);
  assert.deepEqual(await db.listTurns(first.id), []);
});

test("resetScratch replaces the scratch chat right away", async () => {
  const db = await freshDb();
  const first = await db.getScratch(1000);
  await db.saveTurn(turnFor(first.id, "a", 1001));
  const next = await db.resetScratch(1002);
  assert.notEqual(next.id, first.id);
  assert.deepEqual(await db.listTurns(first.id), []);
});

test("saved chat keeps its turns, is listed, and survives the idle reset", async () => {
  const db = await freshDb();
  const t = 1_000_000;
  const chat = await db.getScratch(t);
  await db.saveTurn(turnFor(chat.id, "a", t + 1));
  await db.saveConversation(chat.id, "Ana");
  const list = await db.listConversations();
  assert.deepEqual(list.map((c) => c.title), ["Ana"]);
  const fresh = await db.getScratch(t + 31 * MIN);
  assert.notEqual(fresh.id, chat.id);
  assert.equal((await db.listTurns(chat.id)).length, 1);
});

test("scratch chat is not listed", async () => {
  const db = await freshDb();
  await db.getScratch(1000);
  assert.deepEqual(await db.listConversations(), []);
});

test("saved chats are listed newest first", async () => {
  const db = await freshDb();
  const a = await db.getScratch(1000);
  await db.saveConversation(a.id, "A");
  const b = await db.resetScratch(2000);
  await db.saveConversation(b.id, "B");
  await db.saveTurn(turnFor(a.id, "x", 3000));
  assert.deepEqual((await db.listConversations()).map((c) => c.title), ["A", "B"]);
});

test("deleteConversation removes only its own turns", async () => {
  const db = await freshDb();
  const a = await db.getScratch(1000);
  await db.saveConversation(a.id, "A");
  await db.saveTurn(turnFor(a.id, "a1", 1001));
  const b = await db.resetScratch(2000);
  await db.saveConversation(b.id, "B");
  await db.saveTurn(turnFor(b.id, "b1", 2001));
  await db.deleteConversation(a.id);
  assert.equal(await db.getConversation(a.id), undefined);
  assert.deepEqual(await db.listTurns(a.id), []);
  assert.equal((await db.listTurns(b.id)).length, 1);
});

test("saveTurn with the same id updates it; turns come in createdAt order", async () => {
  const db = await freshDb();
  const c = await db.getScratch(1000);
  await db.saveTurn(turnFor(c.id, "b", 1003));
  await db.saveTurn(turnFor(c.id, "a", 1002));
  await db.saveTurn({ ...turnFor(c.id, "a", 1002), error: "oops" });
  const turns = await db.listTurns(c.id);
  assert.deepEqual(turns.map((t) => t.id), ["a", "b"]);
  assert.equal(turns[0].error, "oops");
});

test("renameConversation changes the title", async () => {
  const db = await freshDb();
  const c = await db.getScratch(1000);
  await db.saveConversation(c.id, "Old");
  await db.renameConversation(c.id, "New");
  assert.equal((await db.getConversation(c.id)).title, "New");
});

test("copyConversation makes a saved copy with its own turns and leaves the original alone", async () => {
  const db = await freshDb();
  const t = 1_000_000;
  const src = await db.getScratch(t);
  await db.saveConversation(src.id, "Pharmacy");
  await db.updateConversation({ ...(await db.getConversation(src.id)), ourLang: "uk" });
  await db.saveTurn(turnFor(src.id, "a", t + MIN));
  await db.saveTurn(turnFor(src.id, "b", t + 2 * MIN));

  const copy = await db.copyConversation(src.id, "Pharmacy (copy)", t + 10 * MIN);
  assert.notEqual(copy.id, src.id);
  assert.equal(copy.title, "Pharmacy (copy)");
  assert.equal(copy.saved, true);
  assert.equal(copy.ourLang, "uk");
  assert.equal(copy.updatedAt, t + 10 * MIN);

  const copied = await db.listTurns(copy.id);
  assert.deepEqual(copied.map((x) => x.input.text), ["a", "b"]);
  assert.ok(copied.every((x) => x.convId === copy.id && x.id !== "a" && x.id !== "b"));
  assert.deepEqual((await db.listTurns(src.id)).map((x) => x.id), ["a", "b"]);

  await db.deleteConversation(src.id);
  assert.equal((await db.listTurns(copy.id)).length, 2);
});
