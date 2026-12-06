# Portal submission flow

**Status:** Pre-implementation design specification (supersedes PR #100). No game code, server code, or `AGENTS.md` policy exceptions are implemented by this document.

Pilot this integration in Week 4, then apply the same handoff to Weeks 1–3. See [the Week 4 proposal](https://github.com/Azuromalachite/kvis-econ-games-2026/issues/63#issuecomment-7450267220) and the [private Portal design](https://github.com/Antooooon125/kvis-econ-games-recording/blob/main/README.md).

```mermaid
flowchart TD
    A["Game ends in success or failure"] --> B["Freeze game-only outcome and decisions before campaign cleanup"]
    B --> C["Show the result and load the Portal form (iframe or same-tab POST fallback)"]
    C --> D["Student enters code, identity, email and exit ticket in Portal"]
    D --> E["Submit to Portal with the same run ID and short-lived private retry credential"]
    E --> F{"Existing record and authorized identical retry?"}
    F -->|Yes| G["Portal displays minimal receipt and clears identifying fields"]
    F -->|No| H{"New run, open assignment and valid submission?"}
    H -->|No| I["Explain what to correct and preserve draft in page memory"]
    I --> D
    H -->|Yes| J["Commit the result, exit ticket and email job together"]
    J --> G
    J --> K["Portal sends the confirmation email"]
    J --> L["Teacher reviews results in Portal"]
    C --> M["After a lost response in same tab within TTL, recover minimal receipt"]
    M --> G
```

## Governance prerequisites before implementation

This document is a design contract only. Before any Week 4 pilot PR wires Portal into `projects/04/`, that implementation PR must record owner-approved updates to `AGENTS.md` and `projects/04/README.md` for two explicit exceptions:

1. **Remote Portal origin & iframe (`AGENTS.md` Rules 1, 3, and 6):** The public game remains static HTML/CSS/JS with zero remote scripts loaded into the game document, and must stay fully playable offline when Portal is unreachable. Embedding a Portal-origin `<iframe>` (strictly sandboxed, exact-origin `postMessage` verification) or posting the game-only handoff over HTTPS to the deployed recording service requires an explicit, scoped exception in `AGENTS.md` and `projects/04/README.md` naming the fixed Portal HTTPS origin.
2. **Post-clear handoff key (`AGENTS.md` Rule 1 and `projects/04/README.md`):** Week 4 currently requires clearing `kvis04:*` keys on restart and completion (`Campaign.clear()` clears the active campaign keys). To allow a refresh on the result screen after campaign cleanup, the pilot PR must update `projects/04/README.md` with a narrow, explicit exception permitting one short-lived, game-only `kvis04:portal-handoff` key to outlive `Campaign.clear()` until verified save, explicit discard, new run, or short TTL expiry (e.g. 15 minutes), while still wiping all active campaign state on completion and wiping `kvis04:portal-handoff` on restart/new run. Practice Ledger endings must also be guarded so they never clear or overwrite a live campaign session.

## Game integration

Load a Portal-owned form on the game's result screen in a sandboxed frame from the fixed Portal HTTPS origin (subject to the governance exception above). The public game transfers only the bounded, non-identifying run summary over HTTPS, using an exact origin and `event.source === frame.contentWindow` check for any `postMessage` handoff. Collect identity, email, code, and exit-ticket text only inside the Portal origin. The teacher-issued six-digit code authorizes submission to an assignment without student sign-in. Student identity and browser outcomes are self-reported.

If the frame cannot load (blocked third-party frame, strict browser policy, or mobile viewport), show an **Open Portal** action that opens Portal in the same tab. Because Portal runs on a different origin and **cannot read the game origin's `sessionStorage`**, the same-tab fallback transfers the bounded, **game-only** run summary directly to Portal via an HTTPS `POST` form submission (carrying zero identity, email, code, or free-text fields — never via query parameters that can appear in server/proxy logs). If neither the iframe nor `POST` handoff is available (or browser storage is disabled / offline), keep the frozen summary in memory and offer a game-only JSON download for manual submission.

Each game supplies its own outcome and a concise, ordered decision log. Include the game ID, build revision, schema version, and an unpredictable `runId`. Keep the same `runId` across retries for that frozen outcome. The Week 4 pilot sends safe arrival, delivered cargo, net cash return, and the key provisioning, guide, messenger, and settlement decisions (aligning with the existing non-identifying trace schema in `projects/04/trace.js`). Students explain one consequential choice and cite evidence from their run in Portal.

For Week 4, build that frozen handoff before each ending calls `Campaign.clear()`, including the failure paths:

- Capture Act III departure choices (guide hire, takshif/messenger letter, rest day, and water reserve) from the page-local agreement state in `chapter.js` (or the committed `trace.js` action log) — those fields are applied by `Campaign.depart` and are not all present on raw `run`, so a snapshot of `run` alone cannot supply the pilot log.
- Freeze the expedition-card outcome (safe arrival, delivered cargo, sold/unsold, cash at settlement, and net cash return) from the local settlement `result` that `finish` and the failure closers pass to the card — not raw `run.cash` / `run.salt` alone, which can disagree with the printed card — together with the ordered decision log and `runId`.
- Omit milestone `notes` and Student Mode local reflections from the game snapshot; reflections belong only in the Portal exit ticket.
- **Walata "Compare another Walata decision" rule:** Before any submission attempt starts for the current ending, clicking **Compare another Walata decision** discards the unfired handoff snapshot and mints a **new `runId`** when the next settlement is chosen, so each distinct settlement has its own immutable snapshot. Once a submission attempt has started or a receipt is committed, lock the active handoff to that committed settlement (disable re-submission from a what-if comparison, or require explicitly discarding an unsent handoff / starting a new run). Portal independently rejects any changed-content retry under an existing `runId` as defense in depth.
- Under the scoped `projects/04/README.md` exception above, store the game-only snapshot in `kvis04:portal-handoff` with a short TTL so a refresh on the result screen can recover the result after `Campaign.clear()`. Clear `kvis04:portal-handoff` on a verified save, explicit **Discard / Clear for next student**, new run, or TTL expiry.

## Portal service

The public game communicates only with the deployed HTTPS service built from the private recording repository. Portal stores student records in a restricted database. Keep names, student numbers, emails, codes, and reflections out of Git history, URLs, query strings, and public game logs. Keep service and email credentials on the server.

The teacher can change the submission deadline, extend the window, or reopen it. The default is seven days in Bangkok time. Portal validates the code, class, game, and deadline for a new submission, and rate-limits code guesses. Before the first submission attempt, Portal issues a high-entropy private retry credential bound to `(runId, assignment)` with a short server-side TTL (e.g. 15 minutes). The weekly code and `runId` alone never permit receipt recovery. After closing, an authorized identical retry (or read-only recovery with a valid, unexpired credential) may retrieve **only** the minimal receipt; changed content is rejected. A result that never saved can be submitted while the assignment is open or reopened.

Portal owns the on-screen receipt and sends the email after the save commits. The email contains the assignment, receipt number, and submission time. Use one email job per receipt and pass a stable idempotency key to the mail provider when supported. If delivery status is uncertain and the provider cannot deduplicate, flag it for teacher review instead of automatically resending. Email delivery can fail independently of the save. The teacher account reviews submissions and delivery status. Developer extracts exclude identifying details and free text.

### Shared-browser cleanup vs. lost-response recovery

To avoid conflicting session requirements on shared classroom devices, Portal separates **identifying form inputs**, **in-tab lost-response retry**, and **long-term receipt proof**:

1. **Identifying fields live in page memory only — never in `sessionStorage` or `localStorage`.** They are preserved across correctable validation errors, cleared immediately upon a verified save (receipt display), explicit **Discard / Clear for next student**, starting a new run, or a short inactivity timeout on the form.
2. **Short-lived retry credential (`sessionStorage`, tab-scoped, 15-minute TTL):** Stored only in Portal's tab-scoped `sessionStorage` (never `localStorage`) so a student who experiences a lost network response or refreshes the result tab can recover or retry within the active session. The read-only recovery endpoint returns **only** the minimal, non-identifying receipt (`receiptNumber`, `assignment`, `submittedAt`, `runId`) — **never** student name, student number, email, or exit-ticket text.
3. **Explicit shared-browser wipe and long-term recovery:** Once a receipt is displayed, Portal immediately clears all identifying form inputs and presents a prominent **Done — clear for next student** button that wipes the retry credential (and signals the game origin to wipe `kvis04:portal-handoff`). Starting a new run, clicking Discard, closing the tab, or letting the 15-minute TTL expire also clears the credential. If a student leaves a shared computer *during* an unresolved lost response without closing the tab or clicking Clear, no identifying fields are persisted in `sessionStorage` and recovery exposes only the minimal receipt number; students are instructed to click **Done — clear for next student** or close the tab before leaving a shared device.
4. **Post-deadline / post-clear recovery:** Within an unclosed tab before the 15-minute TTL expires, the read-only recovery endpoint returns the minimal receipt even if the deadline has just closed. After the tab is closed, cleared for the next student, or past TTL expiry, receipt proof comes from the **confirmation email** or **teacher lookup in Portal** — not an indefinite browser secret.

## Acceptance criteria

- Governance exceptions in `AGENTS.md` and `projects/04/README.md` (fixed Portal HTTPS origin, iframe/POST handoff, and scoped `kvis04:portal-handoff` TTL) are approved and recorded before pilot code merges; Week 4 remains fully playable offline.
- Both a successful and a failed game ending immediately offer submission without student sign-in; Practice Ledger endings never clear a live campaign.
- In Week 4, clicking **Compare another Walata decision** before submission mints a fresh `runId` and replaces the unfired snapshot; after submission starts or commits, the submitted `runId` cannot be mutated (and Portal rejects changed-content retries for an existing `runId`).
- Both iframe `postMessage` (exact origin + frame window check) and same-tab **Open Portal** (`POST` game-only handoff, zero cross-origin `sessionStorage` assumptions, zero query-string PII) transfer the frozen run summary cleanly.
- An invalid or expired code and a mismatched class or game are rejected without clearing the in-memory draft.
- Extending or reopening a deadline takes effect on the server.
- A lost response followed by an identical retry creates one record and one confirmation email job. Within an active tab's credential TTL, the read-only recovery endpoint returns only the minimal non-identifying receipt even after closing; the weekly code alone cannot recover a receipt.
- Test Week 4 success, failure, and a refresh after `Campaign.clear()`. The recoverable `kvis04:portal-handoff` snapshot contains no identity, email, code, milestone notes, or exit-ticket data.
- Test email failure and a lost acknowledgement from the provider. The Portal receipt stays valid and an uncertain send is not blindly duplicated.
- Test a shared browser session: after verified save, identifying form fields are cleared immediately; clicking **Done — clear for next student**, Discard, starting a new run, closing the tab, or waiting past TTL wipes the retry credential and `kvis04:portal-handoff`. After clearing/closing, browser recovery returns nothing (confirmation email or teacher Portal lookup provides receipt proof), and students cannot read or export submissions with the weekly code.
- Test the complete Week 4 flow with invented records before connecting a live classroom.
