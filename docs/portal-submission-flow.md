# Portal submission flow

Pilot this integration in Week 4, then apply the same handoff to Weeks 1–3. See [the Week 4 proposal](https://github.com/Azuromalachite/kvis-econ-games-2026/issues/63#issuecomment-7450267220) and the [private Portal design](https://github.com/Antooooon125/kvis-econ-games-recording/blob/main/README.md).

```mermaid
flowchart TD
    A["Game ends in success or failure"] --> B["Freeze game-only outcome and decisions before campaign cleanup"]
    B --> C["Show the result and immediately load the form from Portal"]
    C --> D["Student enters code, identity, email and exit ticket in Portal"]
    D --> E["Submit to Portal with the same run ID and private retry credential"]
    E --> F{"Existing record and authorized identical retry?"}
    F -->|Yes| G["Portal displays the original receipt"]
    F -->|No| H{"New run, open assignment and valid submission?"}
    H -->|No| I["Explain what to correct and preserve the draft"]
    I --> D
    H -->|Yes| J["Commit the result, exit ticket and email job together"]
    J --> G
    J --> K["Portal sends the confirmation email"]
    J --> L["Teacher reviews results in Portal"]
    C --> M["After a lost response, recover the saved receipt in Portal"]
    M --> G
```

## Game integration

Load a Portal-owned form automatically on the game's result screen in a frame from the Portal origin. If the frame cannot load, show an **Open Portal** link or button that preserves the game-only handoff and opens the Portal form in the same tab. The public game transfers only the run summary over HTTPS. Use an exact origin and frame-window check for any cross-origin messages. Collect identity, email, code and free text only in the Portal form. The teacher-issued six-digit code authorizes submission to an assignment without student sign-in. Student identity and browser outcomes are self-reported.

Each game supplies its own outcome and a concise, ordered decision log. Include the game ID, build revision, schema version, and an unpredictable run ID. Keep the same run ID across retries. The Week 4 pilot sends safe arrival, delivered cargo, net cash return, and the key provisioning, guide, messenger, and settlement decisions. Students explain one consequential choice and cite evidence from their run.

For Week 4, build that decision log before each ending calls `Campaign.clear()`, including the failure paths. Capture Act III departure choices (guide hire, takshif/messenger letter, rest day, and water reserve) from the page-local agreement state in `chapter.js` — those fields are applied by `Campaign.depart` but are not stored on the serializable `run` object, so a snapshot of `run` alone cannot supply the pilot log. Freeze the expedition-card outcome (safe arrival, delivered cargo, sold/unsold, cash at settlement, and net cash return) from the local settlement `result` that `finish` and the failure closers pass to the card — not raw `run.cash` / `run.salt` alone, which can disagree with the printed card — together with that ordered decision log and the run ID. Omit milestone `notes` free text from the game snapshot; reflections belong only in the Portal exit ticket. Save the game-only snapshot under a separate, short-lived session key so a refresh can recover the result after the campaign has been cleared. Clear it on a new run, explicit discard, expiry or a verified save. If browser storage is unavailable, keep the snapshot in memory and offer a game-only download for manual submission.

## Portal service

The public game calls the deployed HTTPS service built from the private recording repository. Portal stores student records in a restricted database. Keep names, student numbers, emails, codes, and reflections out of Git history, URLs, and public game logs. Keep service and email credentials on the server.

The teacher can change the submission deadline, extend the window, or reopen it. The default is seven days in Bangkok time. Portal validates the code, class, game and deadline for a new submission, and limits code guesses. Portal issues a high-entropy private retry credential before the first submission and binds it to the run. The weekly code and run ID alone do not permit receipt recovery. After closing, an authorized identical retry may retrieve only the original receipt. Changed content is rejected. A result that never saved can be submitted while the assignment is open or reopened.

Portal owns the on-screen receipt and sends the email after the save commits. The email contains the assignment, receipt number and submission time. Use one email job per receipt and pass a stable idempotency key to the mail provider when supported. If delivery status is uncertain and the provider cannot deduplicate, flag it for teacher review instead of automatically resending. Email delivery can fail independently of the save. The teacher account reviews submissions and delivery status. Developer extracts exclude identifying details and free text.

Keep unsent identifying fields in the Portal form's memory during correctable errors. Clear them on successful save, discard, or a new run. Keep only the private retry credential in Portal's short-lived session storage for recovery after a refresh. Do not clear that credential merely because the receipt was shown: a refresh or a later recovery still needs it. Clear it on discard, a new run, or expiry. Portal provides a separate read-only recovery operation that uses this credential to return the minimal receipt for a committed submission, even after the deadline. If no save occurred, the student can re-enter the form and submit while the assignment is open.

## Acceptance criteria

- Both a successful and a failed game ending immediately offer submission without student sign-in.
- An invalid or expired code and a mismatched class or game are rejected without clearing the draft.
- Extending or reopening a deadline takes effect on the server.
- A lost response followed by a retry creates one record and one confirmation email job. Recover an accepted receipt after closing with its private credential. Verify that the weekly code alone cannot recover a receipt.
- Test Week 4 success, failure and a refresh after campaign cleanup. The recoverable game snapshot must contain no identity or exit-ticket data.
- Test email failure and a lost acknowledgement from the provider. The Portal receipt stays valid and an uncertain send is not blindly duplicated.
- Test a shared browser session. After save, discard, or a new run, the previous student's identifying fields are cleared. Students cannot read or export submissions with the weekly code.
- Test the complete Week 4 flow with invented records before connecting a live classroom.
