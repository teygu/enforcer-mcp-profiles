# TEYGU Enforcer: Signed Release Verification, MCP Profiles & Synthetic Vectors

Public verification artifacts, reference MCP firewall profiles, and synthetic test vectors for **TEYGU Enforcer** (`teygu-enforcer`), a Pure Rust single-command MCP wrapper (`mcp-wrap`) and keyless enterprise gateway (`serve`).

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
OK: Ed25519 signature verified (application=teygu-enforcer, version=2.1.0, release_id=2026120604, files=6).
```

### Verify Your Downloaded Binary SHA-256 Digest

Compare your downloaded archive against `verification/release-index.json`:

- **macOS (`arm64`) & Linux (`x86_64`):**
  ```bash
  shasum -a 256 teygu-enforcer-macos-arm64.tar.gz
  sha256sum teygu-enforcer-linux-x86_64.tar.gz
  ```
- **Windows 11 (`x86_64`, PowerShell):**
  ```powershell
  Get-FileHash .\teygu-enforcer-windows-x86_64.zip -Algorithm SHA256
  ```

| Archive (`v2.1.0`, `release_id: 2026120604`) | Bytes | Expected SHA-256 |
| --- | ---: | --- |
| `teygu-enforcer-macos-arm64.tar.gz` | `2,956,210` | `22dc9da030d79b029b5e3baa2961e3d80d32ae3e01064144edb1f2c751e73da1` |
| `teygu-enforcer-linux-x86_64.tar.gz` | `3,315,475` | `96c5fdc629651c352610a791ec7ad489ad01247aedb92d446667d0a763fbca22` |
| `teygu-enforcer-windows-x86_64.zip` | `3,242,406` | `3c9b2a5dd85d66a911bd98e56034b14c6d57b3f2719b7fbe9fdc5aed2261801b` |

## 2. Quickstart: Wrap Any MCP Server in One Command

Prefix any stdio MCP server used by Claude Desktop, Cursor, Windsurf, or Antigravity:

```bash
teygu-enforcer mcp-wrap \
  --profile safe-developer \
  --state-dir ./teygu-mcp-state \
  -- npx -y @modelcontextprotocol/server-filesystem ./workspace
```

Verify the generated local ledger and hybrid `Ed25519 + NIST FIPS 204 ML-DSA-65` receipt chain offline:

```bash
teygu-enforcer verify-audit --state-dir ./teygu-mcp-state
```

Generate an offline human Step-Up approval key and sign a high-risk operation:

```bash
teygu-enforcer step-up-keygen --out ~/.config/teygu/step-up-approver.key
teygu-enforcer step-up-sign \
  --signing-key-file ~/.config/teygu/step-up-approver.key \
  --intent-id pay-1 --actor-id ai-bot --session-id sess-1 --nonce 1 \
  --expires-at-unix 1800000000 --capability refund_order \
  --arguments-json '{"amount_cents":2500}'
```

## 3. Reference Profiles & Synthetic Attack Vectors

- [`profiles/strict-readonly.json`](./profiles/strict-readonly.json): Read-only inspection only; blocks all mutations, shell commands, and fund transfers.
- [`profiles/safe-developer.json`](./profiles/safe-developer.json): Scoped workspace access with destructive command filters, taint isolation, and `[REDACTED_BY_TEYGU_SHIELD]` output scrubbing.
- [`profiles/fintech-treasury.json`](./profiles/fintech-treasury.json): Numeric caps, raw EVM calldata inspection, mandatory Step-Up human co-signature above threshold, and tainted-session financial sink blocking.
- [`profiles/autonomous-robotics.json`](./profiles/autonomous-robotics.json): Reference execution boundary for AI-driven robotics and remote teleoperation (`robotics.teleop_actuate`), enforcing torque caps (`<= 40%`), sensor/camera taint isolation, human Step-Up co-signature, and single-use `X25519 + NIST FIPS 203 ML-KEM-768` remote command envelopes.
- [`vectors/synthetic-mcp-attacks.json`](./vectors/synthetic-mcp-attacks.json): Seven synthetic attack and control payloads covering prompt-injected refunds, hidden ERC-20 `approve` delegation, SQL injection, polyglot image uploads, single-use envelope replay, and tainted robotic torque overrides.

## License

Apache License 2.0 (see [`LICENSE`](./LICENSE)).
