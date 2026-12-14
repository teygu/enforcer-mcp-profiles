# TEYGU Enforcer: Signed Release Verification, Banking/ISO 20022 HA Profiles & MCP Firewall Vectors

Public verification artifacts, zero-code financial/ISO 20022 reverse-proxy configurations, reference MCP firewall profiles, and synthetic test vectors for **TEYGU Enforcer** (`teygu-enforcer`), a Pure Rust zero-code payment/ISO 20022 gateway (`gateway`), active-active HA cluster coordinator (`coordinator`), single-command MCP wrapper (`mcp-wrap`), and keyless enterprise vault (`serve`).

Signed binaries for **macOS (`arm64`)**, **Linux (`x86_64`)**, and **Windows (`x86_64`)** are distributed through the [Enforcer Download Portal](https://api.teygu.com/api/customer/enforcer/portal?lang=en). Once downloaded and verified, `teygu-enforcer` runs locally with zero outbound network dependency.

## 1. Verify the Ed25519 Release Signature Offline

Every binary archive is pinned in `verification/release-index.json` and detached-signed (`verification/release-index.sig`) with TEYGU's pinned Ed25519 publisher key (`verification/publisher.pub`):

```text
11a42d3390dae6209c0b4ad39bfbd3bcb8289609bf099329c0a23c08659a8bc2
```

Verify the signature locally with zero external dependencies (Node.js 18+):

```bash
node verification/verify_release_signature.mjs
```

Expected output:

```text
OK: Ed25519 signature verified (application=teygu-enforcer, version=2.1.0, release_id=2026121409, files=6).
```

### Verify Your Downloaded Binary SHA-256 Digest

Compare your downloaded archive against `verification/release-index.json`:

- **macOS (`arm64`) & Linux (`x86_64`):**
  ```bash
  shasum -a 256 teygu-enforcer-macos-arm64.tar.gz
  sha256sum teygu-enforcer-linux-x86_64.tar.gz
  ```
- **Windows 11 / Server (`x86_64`, PowerShell):**
  ```powershell
  Get-FileHash .\teygu-enforcer-windows-x86_64.zip -Algorithm SHA256
  ```

| Archive (`v2.1.0`, `release_id: 2026121409`) | Bytes | Expected SHA-256 |
| --- | ---: | --- |
| `teygu-enforcer-macos-arm64.tar.gz` | `3,261,073` | `78d65274d4d422626095a8bd1ad54c354c5217277bd7dcf2907465854f2fea19` |
| `teygu-enforcer-linux-x86_64.tar.gz` | `3,617,729` | `31ac7b94f8f9712d1eb82ec847db3ae6451c5fd50673eb1a708f02c6ab0794ef` |
| `teygu-enforcer-windows-x86_64.zip` | `3,586,369` | `9df13be1e85a8b199f7f9a825b66af15c74863a3e70975af90f54d61e216abec` |

## 2. Quickstart A: Zero-Code Banking, PSP & ISO 20022 Reverse-Proxy + Active-Active HA Cluster

Drop `teygu-enforcer` in front of any existing Java, .NET, Go, Node.js, or Python payment/core-banking service with zero application code changes (verified end-to-end against open-source **TigerBeetle `v0.18.1`** double-entry accounting and OpenSSL RSA-OAEP KMS key unwrapping):

```bash
# 1. Bootstrap config, policy, 0600 hybrid PQ keys, systemd unit & docker-compose.yml
teygu-enforcer init --template ha-cluster --out-dir ./teygu-bank-config
teygu-enforcer validate-config --config ./teygu-bank-config/enforcer.json

# 2. Run a 30-day zero-risk Shadow Mode pilot first, then switch to fail-closed Enforce Mode
teygu-enforcer gateway --bind 127.0.0.1:8930 --config ./teygu-bank-config/enforcer.json --mode shadow
teygu-enforcer coordinator --bind 127.0.0.1:8940 --state-dir ./teygu-cluster --cluster-secret-file ./teygu-bank-config/secrets/cluster-hmac.key
teygu-enforcer gateway --bind 127.0.0.1:8930 --config ./teygu-bank-config/enforcer.json --mode enforce

# 3. Release a high-value 4-Eyes held wire offline with conjunctive Ed25519 + NIST FIPS 204 ML-DSA-65
teygu-enforcer approve-hold-sign \
  --signing-key-file ./teygu-bank-config/secrets/approver-hybrid.key \
  --shield-pubkey-hex <SHIELD_PUBKEY> --hold-id <HOLD_ID> \
  --payload-hash <BLAKE3_HASH> --expires-at-unix 1800000000
```

## 3. Quickstart B: Wrap Any Local AI MCP Server in One Command

Prefix any stdio MCP server used by Claude Desktop, Cursor, Windsurf, or Antigravity:

```bash
teygu-enforcer mcp-wrap \
  --profile safe-developer \
  --state-dir ./teygu-mcp-state \
  -- npx -y @modelcontextprotocol/server-filesystem ./workspace

teygu-enforcer verify-audit --state-dir ./teygu-mcp-state
```

## 4. Reference Profiles & Synthetic Attack Vectors

- [`profiles/iso20022-bank-ha-gateway.json`](./profiles/iso20022-bank-ha-gateway.json): Zero-code REST JSON + ISO 20022 (`pain.001` & `pacs.008`) banking reverse-proxy with exact minor-unit decimal math, batch `CtrlSum` anti-smuggling, active-active HA coordinator sync, and 4-Eyes hybrid PQ holds.
- [`profiles/strict-readonly.json`](./profiles/strict-readonly.json): Read-only inspection only; blocks all mutations, shell commands, and fund transfers.
- [`profiles/safe-developer.json`](./profiles/safe-developer.json): Scoped workspace access with destructive command filters, taint isolation, and `[REDACTED_BY_TEYGU_SHIELD]` output scrubbing.
- [`profiles/fintech-treasury.json`](./profiles/fintech-treasury.json): Numeric caps, raw EVM calldata inspection, mandatory Step-Up human co-signature above threshold, and tainted-session financial sink blocking.
- [`profiles/autonomous-robotics.json`](./profiles/autonomous-robotics.json): Reference execution boundary for AI-driven robotics and remote teleoperation (`robotics.teleop_actuate`), enforcing torque caps (`<= 40%`), sensor/camera taint isolation, human Step-Up co-signature, and single-use `X25519 + NIST FIPS 203 ML-KEM-768` remote command envelopes.
- [`vectors/synthetic-mcp-attacks.json`](./vectors/synthetic-mcp-attacks.json): Seven synthetic attack and control payloads covering prompt-injected refunds, hidden ERC-20 `approve` delegation, SQL injection, polyglot image uploads, single-use envelope replay, and tainted robotic torque overrides.

## License

The reference profiles, synthetic test vectors, and verification scripts in this repository are licensed under the Apache License 2.0 (see [`LICENSE`](./LICENSE)).

**Proprietary Binaries:** The downloadable `teygu-enforcer` binary packages distributed via the TEYGU Enforcer Download Portal are closed-source proprietary commercial software owned by TEYGU Security Research. All Rights Reserved.
