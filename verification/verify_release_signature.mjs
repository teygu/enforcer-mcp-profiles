#!/usr/bin/env node
// Zero-dependency Ed25519 verifier for signed TEYGU Enforcer releases (Node.js 18+).
import { createPublicKey, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

const pubHex = readFileSync(join(here, "publisher.pub"), "utf8").trim();
if (!/^[0-9a-fA-F]{64}$/.test(pubHex)) {
  console.error("FAIL: publisher.pub must contain a 64-character hex Ed25519 public key.");
  process.exit(1);
}

const indexBytes = readFileSync(join(here, "release-index.json"));
const sigBytes = readFileSync(join(here, "release-index.sig"));
if (sigBytes.length !== 64) {
  console.error(`FAIL: release-index.sig must be 64 bytes, got ${sigBytes.length}.`);
  process.exit(1);
}

const publicKey = createPublicKey({
  key: Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(pubHex, "hex")]),
  format: "der",
  type: "spki",
});

const valid = verify(null, indexBytes, publicKey, sigBytes);
if (!valid) {
  console.error("FAIL: Ed25519 signature verification failed for release-index.json.");
  process.exit(1);
}

const manifest = JSON.parse(indexBytes.toString("utf8"));
console.log(
  `OK: Ed25519 signature verified (application=${manifest.application}, version=${manifest.version}, release_id=${manifest.release_id}, files=${Object.keys(manifest.files || {}).length}).`
);
