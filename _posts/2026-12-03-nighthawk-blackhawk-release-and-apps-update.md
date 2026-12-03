---
layout: post
title: "nighthawk blackhawk release and apps update"
subtitle: "Press Release"
post_type: press release
date: 2026-12-01
---

Nighthawk Apps's December update includes **Blackhawk** + the shared UniFFI wallet core and the Nighthawk client suite for **DarkFi testnet** — Android **3.2.XX**, iOS **3.2.XX**, Desktop **3.2.XX**, **Moonshine** **3.2.XX**, and **darkfi-lightwalletd** **0.3.XX** — together with a public gRPC trial endpoint at **`https://testnet.lightwalletd.com`**. The release finishes extraction of one Rust cryptography and sync stack for every client app and CLI product, and wires default testnet wallets to operator-hosted TLS infrastructure described on [lightwalletd.com](https://lightwalletd.com/posts/december2026) for **DarkFi Testnet v3a**.

Since the August suite announcement, testers moved from ad hoc ngrok presets to a pinned, Cloudflare-fronted light wallet hostname. Clients now negotiate gRPC through the edge with an explicit content type the proxy accepts, while leaf certificate pinning along with the Tor or Nym transport keep remote sync off cleartext defaults. This remains **testnet-only** software on highly experimental chain code; DRK on testnet has no monetary value.

---

## blackhawk as the shared core

**[blackhawk](https://github.com/nighthawk-apps/blackhawk)** is Nighthawk’s standalone MIT workspace for DarkFi wallet logic, light-client gRPC, and UnifOMR v2. Tag **v0.4.2** is the backbone of the current lockstep: light-wallet proto **2.2.0**, DarkFi pin `b87318e80`, and the **`blackhawk-unifomr`** crate with no DarkFi dependency — Param2 RLWE clues, compact digests, and streaming Batch PIR shared with **darkfi-lightwalletd** and every app build.

`wallet` is the default Cargo feature; Android, iOS, and Desktop enable **`darkirc`** and **`nym`** explicitly for in-process DarkIRC and mixnet routing. Post-0.4.1 hardening adds feature-gated transport, PIR stream bounds, the **`unifomr-v2`** scheme check, F-Droid-oriented reproducible Android FFI builds, and TLS integration tests against the public testnet host. Wallet apps no longer drift on forked mobile FFI trees: they submodule the same tagged **Blackhawk** commit and regenerate UniFFI bindings from one UDL.

Sync policy is unchanged in spirit from the summer release: compact-block trial decryption remains the default path for broad testnet participation, while opt-in **UnifOMR v2** (scheme `0x05`) offers encrypted any-match digests and SealPIR-style `FetchPirBatch` retrieval when the server is built with FHE detection. Moonshine stays **UnifOMR-only** with no PerfOMR fallback; graphical clients may degrade to padded trial sync only when UnifOMR cannot complete.

---

## testnet.lightwalletd.com and lightwalletd.com

Nighthawk Apps operates [lightwalletd.com](https://lightwalletd.com) — historically a Zcash light wallet domain — and is now preparing that property to document **DarkFi** light-wallet operations alongside the Zcash-era archive. The [December 2026 post](https://lightwalletd.com/posts/december2026) introduces a **DarkFi Testnet v3a** trial: a reachable **`darkfi-lightwalletd`** instance at **`https://testnet.lightwalletd.com`** so Nighthawk Wallet can exercise synchronization, compact-block retrieval, broadcast, and reliability without each tester running Mac Studio ngrok tunnels.

**darkfi-lightwalletd 0.3.18** aligns Caddy’s public origin with that hostname so TLS termination and gRPC upgrades match what clients pin. Recent server releases preserved pre-broadcast OMR clues when confirmation RPCs fail indeterminately, tightened shared UnifOMR code paths with **Blackhawk 0.4.2**, and kept compact-block relay and optional clue publication compatible with proto **2.2.0**. Cleartext remains refused off-loopback; remote wallets pin the leaf SHA-256 digest and may route via Tor.

The trial scope mirrors the lightwalletd.com notice: wallet sync on v3a, compact blocks, transaction broadcast, performance under load, and privacy-preserving client behavior which is still experimental infrastructure that may restart or go offline during testing.

Operators sizing their own **darkfi-lightwalletd** deployments can use the same planning table as the August release; UnifOMR detection and compact-block cache dominate RAM and CPU at scale:

| Scale | CPU | RAM | Storage | Bandwidth |
|-------|-----|-----|---------|-----------|
| ~1k users | 2 cores | 4 GB | 50 GB SSD | ~50 Mbps |
| ~10k users | 8 cores | 16 GB | 200 GB SSD | ~500 Mbps |
| ~100k users | 32+ cores (detector pool) | 64+ GB | 1 TB NVMe | ~5 Gbps |

A reachable `darkfid` JSON-RPC peer is still required for ingest; public testnet clients should expect pinned TLS and must not treat trial service availability as a production SLA at this point in time.

---

## client suite updates

### android

**3.2.06** ships the **Blackhawk 0.4.2** FFI, defaulting testnet sync to **`https://testnet.lightwalletd.com:443`** with the current leaf pin. Saved legacy ngrok Studio URLs migrate automatically. The receive screen drops Zcash-era shield iconography appropriate to a confidential DRK model. Wide layouts use a left navigation rail; chat renders in **IBM Plex** with **Kenney** UI sounds for chat, connect, send, and receive. New mnemonic backups draw **22 distinct words** (older phrases with repeated words still restore). F-Droid testnet builds track the same version via the **nighthawk-darkfi-wallet** recipe.

### iOS

**3.2.06** matches Android on **Blackhawk**, proto **2.2.0**, default testnet host, and ngrok migration. PIN handling fails closed when Keychain reads cannot decode. **Arti** Tor and optional **Nym** cover sync and DarkIRC; iPad uses a native wide layout with the selection bar anchored on the rail. TestFlight archives consume the same UniFFI API (`DarkfiWalletHandle`) as Android.

### desktop

**nighthawk-desktop 3.2.6** pins CI to **Blackhawk 0.4.2**, defaults the server preset to the TLS testnet host, and rewrites retired ngrok URLs including `:443` variants. The Tauri 2 + Lit UI shares the left rail and IBM Plex chat treatment with mobile. Tor remains the recommended path for non-loopback lightwalletd and DarkIRC.

### moonshine (CLI)

**Moonshine 3.2.6** locks **darkfi-lightwalletd 0.3.18** and sends gRPC metadata Cloudflare proxies correctly. Default `~/.config/moonshine/config.toml` targets **`https://testnet.lightwalletd.com`** over Tor with the same leaf pin; ngrok migration matches the graphical apps. The CLI remains UnifOMR-only for operators who want the strictest light-server privacy posture without GUI fallbacks.

---

## what improved across the suite

December work closes the loop begun when **Blackhawk** left the Android tree as a named product: one versioned core, one proto revision, and one public testnet endpoint family instead of per-platform sync experiments. Transport defaults (**Nym** with **Arti** fallback and a persistent disable-direct-connections lock) sit on the same pinned TLS trust anchor. UI polish — rail navigation, readable chat typography, and subtle feedback sounds — targets daily testnet use without changing the confidentiality model on-chain.

Relative to the August announcement, the headline shift is operational: testers can point stock builds at **testnet.lightwalletd.com**, help validate **DarkFi Testnet v3a** against real edge-hosted gRPC, and file issues against tagged GitHub releases while **lightwalletd.com** documents the trial for the wider light-wallet community.

---

## availability

Testnet builds, operator docs, and release assets are published through Nighthawk Apps’s GitHub organization. NOTE: This remains testnet trial software; assets have no value and infrastructure may change without notice. Feedback on sync, chat, and the public lightwalletd trial is welcome at the #nighthawk channel on DarkIRC Chat via the Nighthawk Android, iOS and Desktop apps.

**repositories:**

- [blackhawk](https://github.com/nighthawk-apps/blackhawk) — shared UniFFI core + UnifOMR v2
- [darkfi-lightwalletd](https://github.com/nighthawk-apps/darkfi-lightwalletd) — light wallet server + UnifOMR
- [moonshine](https://github.com/nighthawk-apps/moonshine) — CLI light wallet
- [nighthawk-android-wallet](https://github.com/nighthawk-apps/nighthawk-android-wallet) — Android
- [nighthawk-ios-wallet](https://github.com/nighthawk-apps/nighthawk-ios-wallet) — iOS
- [nighthawk-desktop](https://github.com/nighthawk-apps/nighthawk-desktop) — Desktop App (Tauri)

**trial endpoint:** [testnet.lightwalletd.com](https://testnet.lightwalletd.com) (gRPC over TLS; see [lightwalletd.com/posts/december2026](https://lightwalletd.com/posts/december2026))

**contact:** X: [@nighthawkwallet](https://x.com/nighthawkwallet), [@nighthawkapps](https://x.com/nighthawkapps), [email@nighthawkapps.com](mailto:email@nighthawkapps.com)  
**eeb:** [nighthawkapps.com](https://nighthawkapps.com) · [nighthawkapps.com/blog](https://nighthawkapps.com/blog/) · [nighthawkwallet.com/changelog](https://nighthawkwallet.com/changelog/)  
**source:** [github.com/nighthawk-apps](https://github.com/nighthawk-apps)