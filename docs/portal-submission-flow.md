# Portal submission flow

Pilot this integration in Week 4, then apply the same handoff to Weeks 1–3. See [the Week 4 proposal](https://github.com/Azuromalachite/kvis-econ-games-2026/issues/63#issuecomment-7450267220) and the [private Portal design](https://github.com/Antooooon125/kvis-econ-games-recording/blob/main/README.md).

```mermaid
flowchart TD
    A["Game ends in success or failure"] --> B["Freeze outcome and key decisions under one run ID"]
    B --> C["Show the result and Portal form immediately"]
    C --> D["Student enters weekly code, name, number, class, email and exit ticket"]
    D --> E["Submit over HTTPS to the deployed Portal API"]
    E --> F{"Already saved with this run ID and content?"}
    F -->|Yes| G["Return the original receipt"]
    F -->|No| H{"Assignment open and submission valid?"}
    H -->|No| I["Explain what to correct and preserve the draft"]
    I --> D
    H -->|Yes| J["Commit the result, exit ticket and email job together"]
    J --> G
    J --> K["Send a confirmation email"]
    J --> L["Teacher reviews results in Portal"]
```

## Game integration

Show the form automatically as part of the ending. Let students review the outcome and key decisions, write a short exit ticket, and submit once. Students use a teacher-issued six-digit code and do not sign in. The code authorizes submission to an assignment. Student identity and browser outcomes are self-reported.

Each game supplies its own outcome and a concise, ordered decision log. Include the game ID, build revision, schema version, and an unpredictable run ID. Keep the same run ID across retries. The Week 4 pilot sends safe arrival, delivered cargo, net cash return, and the key provisioning, guide, messenger, and settlement decisions. Students explain one consequential choice and cite evidence from their run.

## Portal service

The public game calls the deployed HTTPS service built from the private recording repository. Portal stores student records in a restricted database. Keep names, student numbers, emails, codes, and reflections out of Git history, URLs, and public game logs. Keep service and email credentials on the server.

The teacher can change the submission deadline, extend the window, or reopen it. The default is seven days in Bangkok time. The server validates the code, class, game and deadline, and limits code guesses. A changed payload under a previously accepted run ID is rejected. A retry of an identical accepted submission can return its receipt after closing. A result that never saved can be submitted while the assignment is open or reopened.

The on-screen receipt confirms the database save. The email contains the assignment, receipt number and submission time. Email delivery can fail independently of the save. The teacher account reviews submissions and delivery status. Developer extracts exclude identifying details and free text.

## Acceptance criteria

- Both a successful and a failed game ending immediately offer submission without student sign-in.
- An invalid or expired code and a mismatched class or game are rejected without clearing the draft.
- Extending or reopening a deadline takes effect on the server.
- A lost response followed by a retry creates one record and one confirmation email job. An identical accepted retry works after closing.
- Email delivery failure leaves the saved receipt valid. Students cannot read or export submissions with the weekly code.
- Test the complete Week 4 flow with invented records before connecting a live classroom.
