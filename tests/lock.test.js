import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCreateOptions, buildGetOptions, maskKey, toBase64Url, fromBase64Url } from "../js/lock.js";

const challenge = new Uint8Array([1, 2, 3]);
const userId = new Uint8Array([9, 9]);

test("create options ask for the phone's own lock with verification", () => {
  const o = buildCreateOptions(challenge, userId);
  assert.equal(o.challenge, challenge);
  assert.equal(o.rp.name, "RoTranslator");
  assert.equal("id" in o.rp, false);
  assert.equal(o.user.id, userId);
  assert.equal(o.user.name, "RoTranslator");
  assert.deepEqual(o.pubKeyCredParams.map((p) => p.alg), [-7, -257]);
  assert.deepEqual(o.authenticatorSelection, {
    authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged",
  });
  assert.equal(o.timeout, 60000);
});

test("get options allow only our credential and require verification", () => {
  const id = new Uint8Array([7, 7, 7]);
  const o = buildGetOptions(challenge, id);
  assert.deepEqual(o.allowCredentials, [{ type: "public-key", id }]);
  assert.equal(o.userVerification, "required");
});

test("credential ids survive base64url", () => {
  const bytes = new Uint8Array([0, 250, 251, 252, 253, 254, 255]);
  assert.deepEqual(fromBase64Url(toBase64Url(bytes)), bytes);
  assert.doesNotMatch(toBase64Url(bytes), /[+/=]/);
});

test("keys are shown masked", () => {
  assert.equal(maskKey("sk-ant-api03-EF0abcdIQAA"), "sk-ant-…IQAA");
  assert.equal(maskKey(""), "Not set");
});
