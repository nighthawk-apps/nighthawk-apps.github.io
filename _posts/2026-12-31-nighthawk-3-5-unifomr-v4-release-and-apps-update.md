---
layout: post
title: "nighthawk 3.5 unifomr v4 release and apps update"
subtitle: "Press Release"
post_type: press release
date: 2026-12-31
---

Nighthawk Apps releases **Nighthawk 3.5** for **DarkFi testnet**: Android **3.5.00**, iOS **3.5.00**, Desktop **3.5.0** and **Moonshine** **3.5.0**, with **Blackhawk 0.4.14** and **darkfi-lightwalletd 0.3.28**. This release ships **UnifOMR v4** across the suite.

Since our [last update](https://nighthawkapps.com/blog/), the suite has also gained faster trial decryption, new DAO screens, a shared call engine and tools for AI agents. This remains **testnet-only** software on highly experimental chain code; DRK on testnet has no monetary value.

---

## unifomr v4

**UnifOMR v4** replaces UnifOMR v3 and moves the light-wallet protocol from `3.0.0` to **`4.0.0`**. It lets a wallet find its payments without trial-decrypting every output and without telling the server which outputs are its own. It landed in Blackhawk, the shared core, in commit [`c2163e5`](https://github.com/nighthawk-apps/blackhawk/commit/c2163e5599190ffcde5ed769bb0235ec9246300e), and is included in every 3.5 release.

At 4,096 messages, UnifOMR v4 downloads about **0.89 MiB**, compared with about **18.6 MB** for v3. It is meant for busy chains; on a quiet chain, its daily key upload makes it use more traffic than normal sync.

UnifOMR v4 is experimental and **opt-in**. Trial decryption remains the default on every client. To find payments that a v4 window missed, such as those sent without a clue, rescan with UnifOMR off. Turn v4 on under **Settings → Advanced** on Android and iOS, under **Settings** on Desktop, or with `--unifomr-v4` in Moonshine.

This release requires **darkfi-lightwalletd 0.3.28** or later. Protocol `4.0.0` is not compatible with earlier UnifOMR versions, so update your wallet and server together.

**Testing:** live sync verified, live transaction test pending. Moonshine 3.5.0 completed the live sync over Tor against testnet.lightwalletd.com.

---

## blackhawk as the shared core

**[blackhawk](https://github.com/nighthawk-apps/blackhawk)** is Nighthawk's standalone Rust workspace for DarkFi wallet logic, light-client gRPC, trial decryption, UnifOMR, transport, DarkIRC and calls. In November 2026, the Rust FFI code moved out of the Android client into this dedicated repository, and all four clients and the server switched to it.

All four clients and darkfi-lightwalletd in this release pin **Blackhawk 0.4.14**, which uses DarkFi `5d4ee050f` on the `nighthawk-testnet` branch.

**Faster trial decryption.** All clients now use the Zakura curve library. On one Cortex-A78 core of a Volla Phone Quintus, opening a note takes 37 µs instead of 107 µs.

**Chat and calls.** Chats between Nighthawk users use post-quantum encryption. Android and iOS calls run on one shared engine; both people need version 3.3.04 or newer. Desktop has no calls.

**AI agents.** Blackhawk includes `blackhawk-mcp`, a local Model Context Protocol server for AI agents. Wallet, token and DAO operations are opt-in and spend-capped. Build the server from source for this release.

---

## testnet.lightwalletd.com and darkfi-lightwalletd

**darkfi-lightwalletd 0.3.28** adds the UnifOMR v4 server and clue directory and advertises support for DAO vote commitments. It is running on the public trial endpoint [`https://testnet.lightwalletd.com`](https://testnet.lightwalletd.com). Every client pins the endpoint's leaf certificate.

Earlier server releases since our last update tied clue uploads to the sender, stopped logging visitors in the proxy setup, and changed the DAO vote format in 0.3.27 so that wallets can check votes against the vote transaction.

---

## client suite updates

### android

**3.5.00** adds UnifOMR v4 and fixes chat and wallet reliability issues. The [GitHub release](https://github.com/nighthawk-apps/nighthawk-android-wallet/releases/tag/v3.5.00) carries `nighthawk-testnet-3.5.00.apk` and `SHA256SUMS.txt`. Android 3.5.00 is not yet on F-Droid. F-Droid signs its own builds, so switching between the F-Droid and GitHub APKs means uninstalling.

Android 3.4.01 fixed the first-sync problem in 3.4.00. Android and iOS route sync and chat through **Nym** by default, with switching to **Arti (Tor)** and a persistent lock that disables direct connections.

### iOS

**3.5.00** adds UnifOMR v4 and improves chat contact safety: it prevents an unverified contact key from being overwritten by another key and clears a scanned wallet address when a contact key changes. TestFlight availability for this build is still **pending**. iOS 3.4.01 added PIN confirmation for sending when Face ID is not set up, and for DAO and token transactions.

### desktop

**nighthawk-desktop 3.5.0** adds UnifOMR v4, moves existing preferences to make it opt-in, and refuses uninitialized loopback proxy ports in mining. The [GitHub release](https://github.com/nighthawk-apps/nighthawk-desktop/releases/tag/v3.5.0) has builds for Windows, macOS and Linux, with `SHA256SUMS.txt`.

**First launch on macOS.** Both Desktop 3.5.0 macOS DMGs, Apple Silicon and universal, are ad-hoc builds and are not notarized by Apple. Gatekeeper blocks the app as coming from an unidentified developer. To open it, right-click the app and choose **Open**, or allow it in **System Settings** under **Privacy & Security**.

### moonshine (CLI)

**Moonshine 3.5.0** adds UnifOMR v4, strengthens checks when the chain reorganizes, and makes syncing against real servers more reliable. The [GitHub release](https://github.com/nighthawk-apps/moonshine/releases/tag/v3.5.0) has no prebuilt binaries; build Moonshine from source. Moonshine uses Tor by default.

---

## what improved across the suite

**DAO governance.** DAO vote verification now stops if the server cannot provide DAO vote commitments, and on upgrade the wallet rewinds before removing unverified vote records. Desktop also added DAO screens where members can follow proposals, quorum and votes, and see which votes and payouts need their attention.

**Wallet safety.** A payment whose answer was lost is not offered again while it may still land. Wallets detect more chain reorganizations, keep sent payments during a rescan, and find payments to restored wallets' other addresses. See the [changelog](https://nighthawkwallet.com/changelog/) for the full list.

---

## availability

All six Nighthawk 3.5 releases were published on 2026-12-30 WITA through [Nighthawk Apps's GitHub organization](https://github.com/nighthawk-apps): **v3.5.00** for Android and iOS, **v3.5.0** for Desktop and Moonshine, **v0.4.14** for Blackhawk and **v0.3.28** for darkfi-lightwalletd. NOTE: This remains testnet trial software; assets have no value and infrastructure may change without notice. Feedback on sync, chat, and the public lightwalletd trial is welcome at the #nighthawk channel on DarkIRC Chat via the Nighthawk Android, iOS and Desktop apps.

**repositories:**

- [blackhawk](https://github.com/nighthawk-apps/blackhawk) — shared core, UnifOMR and `blackhawk-mcp`
- [darkfi-lightwalletd](https://github.com/nighthawk-apps/darkfi-lightwalletd) — light wallet server + UnifOMR
- [moonshine](https://github.com/nighthawk-apps/moonshine) — CLI light wallet
- [nighthawk-android-wallet](https://github.com/nighthawk-apps/nighthawk-android-wallet) — Android
- [nighthawk-ios-wallet](https://github.com/nighthawk-apps/nighthawk-ios-wallet) — iOS
- [nighthawk-desktop](https://github.com/nighthawk-apps/nighthawk-desktop) — Desktop App (Tauri)

**trial endpoint:** [testnet.lightwalletd.com](https://testnet.lightwalletd.com) (gRPC over TLS; see [lightwalletd.com/posts/december2026](https://lightwalletd.com/posts/december2026))

**contact:** X: [@nighthawkwallet](https://x.com/nighthawkwallet), [@nighthawkapps](https://x.com/nighthawkapps), [email@nighthawkapps.com](mailto:email@nighthawkapps.com)  
**web:** [nighthawkapps.com](https://nighthawkapps.com) · [nighthawkapps.com/blog](https://nighthawkapps.com/blog/) · [nighthawkwallet.com/changelog](https://nighthawkwallet.com/changelog/)  
**source:** [github.com/nighthawk-apps](https://github.com/nighthawk-apps)
