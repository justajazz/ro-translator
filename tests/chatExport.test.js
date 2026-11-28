import { test } from "node:test";
import assert from "node:assert/strict";
import { stripChatExport } from "../js/chatExport.js";

test("strips iOS-style lines", () => assert.equal(
  stripChatExport("[21:13, 27/11/2026] Ana Popescu: Bună seara!\n[21:14, 27/11/2026] Ana Popescu: A ajuns"),
  "Bună seara!\nA ajuns"));

test("strips Android-style lines", () => assert.equal(
  stripChatExport("27/11/2026, 21:13 - Ana: Bună seara!"), "Bună seara!"));

test("keeps continuation lines of a multi-line message", () => assert.equal(
  stripChatExport("[21:15, 27/11/2026] Ana: Eu ajung târziu,\nsi cheltuielile maine"),
  "Eu ajung târziu,\nsi cheltuielile maine"));

test("leaves ordinary text unchanged", () => assert.equal(
  stripChatExport("он на улице? 21:13"), "он на улице? 21:13"));
