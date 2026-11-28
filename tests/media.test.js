import { test } from "node:test";
import assert from "node:assert/strict";
import { fitSize, MAX_PDF_BYTES, checkPdf, THUMB_SIDE } from "../js/media.js";

test("large landscape photo shrinks to 1568 px on the long side", () => {
  assert.deepEqual(fitSize(4032, 3024), { w: 1568, h: 1176 });
});

test("portrait photo keeps its proportions", () => {
  assert.deepEqual(fitSize(3024, 4032), { w: 1176, h: 1568 });
});

test("small photo is not enlarged", () => {
  assert.deepEqual(fitSize(800, 600), { w: 800, h: 600 });
});

test("PDF size limit is 10 MB", () => {
  assert.equal(MAX_PDF_BYTES, 10 * 1024 * 1024);
  assert.equal(checkPdf(11 * 1024 * 1024), "This PDF is larger than 10 MB.");
  assert.equal(checkPdf(1000), null);
});

test("thumbnails are sharp enough for high-density screens", () => {
  assert.equal(THUMB_SIDE, 480);
});
