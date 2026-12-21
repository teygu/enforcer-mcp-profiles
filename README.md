# TEYGU Enforcer profiles and release verification

This repository contains example configurations, synthetic test vectors and signed release metadata. The current Enforcer pilot package is available for **Linux x86_64** through the [approved pilot portal](https://api.teygu.com/api/customer/enforcer/portal?lang=en).

If you want to try TEYGU without a pilot, start with the [14 browser checks](https://teygu.com/en/trial) or the [10-check offline kit](https://teygu.com/en/plans#download). The archive digest below applies only to Enforcer.

## Verify a pilot download

Release **2026122101** · Enforcer **2.1.0**

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `teygu-enforcer-linux-x86_64.tar.gz` | 8,232,830 | `0d816c94cecd32ed9c7b53eb1ce1882399dbf073d0b1c3fd2474ede57a46e7fd` |

Confirm the publisher key against your independent copy before trusting this checkout. The [public key](verification/publisher.pub) for this release is `11a42d3390dae6209c0b4ad39bfbd3bcb8289609bf099329c0a23c08659a8bc2`.

From the repository root, use Node.js 18 or later to verify the signature over the [release index](verification/release-index.json).

```sh
node verification/verify_release_signature.mjs
```

Expected output

```text
OK: Ed25519 signature verified (application=teygu-enforcer, version=2.1.0, release_id=2026122101, files=3).
```

The archive contains `teygu-enforcer`, `teygu-settlement`, `KURULUM-TR.txt` and `README.txt`. Run `./teygu-settlement --help` for the separate pilot tool. The [payment report](https://teygu.com/en/validation) and [Türkçe sonuçlar](https://teygu.com/dogrulama) describe the one-hour synthetic test. The offline demo runs its own five scenarios.

The index lists one archive and two guides. The verifier checks the signed index. Check the downloaded file separately before extracting it.

```sh
sha256sum teygu-enforcer-linux-x86_64.tar.gz
```

Compare the result with the archive entry in the verified index. Stop if the key, signature or digest differs.

## Upgrade to 2026122101

Update gateway nodes and the coordinator together. Match the signed release ID and archive digest, since the version string is still 2.1.0. Run `doctor --service serve` or `doctor --service gateway` for the installed command. The wrapper accepts one JSON-RPC request per line and passes only explicitly selected environment variables. Bind each credential alias to a single origin. Use a separate state directory for each trust boundary.

Review each recipient in `payment.items` for ISO 20022 batches. Retrieve a specific order with `GET /enforcer/v1/holds/{hold_id}`. For an interrupted settlement, confirm the posting status independently before considering offline reconciliation. This command requires new signed claim evidence. It never resubmits a payment.

## Start an isolated pilot

After extracting the verified archive in a new directory, run `./teygu-enforcer demo` for the offline example. The gateway and MCP wrapper require a valid license with the relevant permissions.

1. Follow the [payment gateway setup](https://teygu.com/en/integration#bank-gateway) to generate a configuration, add your license and run `doctor` with `--license-file`.
2. Initialize each new state directory once with `--initialize-state-only`. Save the printed state pin independently and supply it with `--expected-state-pin` on later starts.
3. Begin in `observe` mode. It does not forward requests. In `shadow` mode requests can reach the upstream service. Use an isolated target and synthetic data. Review the [pilot modes](https://teygu.com/en/plans) before choosing `enforce`.

For a local MCP server, use the [MCP setup guide](https://teygu.com/en/integration#mcp-wrap) and a verified local executable. Keep the state directory and pin separate from the gateway.

## Reference files

The examples describe policies. Use your installed release to generate and validate a deployment configuration.

- [ISO 20022 gateway](profiles/iso20022-bank-ha-gateway.json) covers an example payment configuration with a coordinator.
- [Read-only](profiles/strict-readonly.json) restricts tools to inspection.
- [Developer](profiles/safe-developer.json) illustrates workspace and command restrictions.
- [Treasury](profiles/fintech-treasury.json) shows amount limits and approval rules.
- [Robotics](profiles/autonomous-robotics.json) expresses its cap as a percentage. The browser trial uses a separate simulated limit in newton-metres.
- [Synthetic MCP vectors](vectors/synthetic-mcp-attacks.json) provide example inputs for policy review.

## License

The profiles, vectors and verification scripts are available under the [Apache License 2.0](LICENSE). The Enforcer pilot package is proprietary software distributed under a separate commercial license.
