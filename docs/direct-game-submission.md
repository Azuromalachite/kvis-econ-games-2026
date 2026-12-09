# Issue 2 · Direct submission and receipt delivery

Draft proposal for review. This follows the server-recorded gameplay proposed in Issue 1 and revises the handoff described in the [Portal submission design](portal-submission-flow.md). [PR #122](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/122) remains the Week 4 prototype.

## Submit from the ending screen

1. Validate the class, game, and open assignment using the teacher-issued code at run start, rate-limit code guesses, and bind the run to that assignment. At the ending, the Portal form opens from the fixed HTTPS origin via the approved iframe handoff or a same-tab POST fallback. The public game hands off only the run reference with its short-lived authorization. Inside Portal, the student reviews their first name, surname, and student number, then clicks **Submit Play Record**. Preserve leading zeros. If email is enabled, confirm the receipt address. No file upload or Teams assignment is required.
2. Render verifies the run credential, assignment, and valid ending. It derives the result from the decisions recorded under Issue 1. Enforce the current deadline and any revocation for a new save. Student identity is self-reported. The same backend records and accepts the run, so this design does not require a public/private key pair. Exclude MAC addresses.
3. Neon saves one submission per assignment and run and the optional email job in one transaction. Display the receipt after commit. An authenticated identical retry returns the original minimal receipt even after the deadline. Reject a retry that changes already saved content.
4. Resend attempts email delivery independently. A failure leaves the saved result available. The signed-in teacher can review results and download an Excel workbook with Results and Decisions sheets linked by run ID.

Keep names, student numbers, email, and reflections in Portal form memory until submission. Exclude them from URLs, browser storage, and logs. Clear the form after a verified save, on **Done — clear for next student**, on discard or new run, and after inactivity. For refresh or lost-response recovery, keep only a high-entropy, tab-scoped credential in Portal session storage, bound to the run and assignment with a 15-minute server-side expiry. Return only the receipt number and submission time to an authorized recovery request. Clear or invalidate recovery state on Done, discard, new run, or expiry. After that, the teacher or confirmation email supplies the receipt. Preserve the approved fixed-origin handoff and shared-browser safeguards in the [Portal submission design](portal-submission-flow.md).

## Receipt retries · Thailand time (UTC+7)

| Day | Retry schedule |
| --- | --- |
| School working day | Hourly, 08:00 through 17:00 |
| Weekend or school holiday | Once at 09:00 |

One short Render Cron Job checks the school calendar before connecting to Neon, processes due jobs, and exits. Convert the schedule to UTC for Render. Remove the existing five-second database polling. Submissions, on-screen receipts, and the first email attempt work independently of the schedule. If an earlier email attempt may have reached Resend and its 24-hour duplicate-prevention window has expired, flag it for teacher review. [Render Cron Jobs](https://render.com/docs/cronjobs) · [Resend idempotency keys](https://resend.com/changelog/idempotency-keys)

Keep one email job per receipt. The immediate sender and the retry job use the same atomic database claim, with a short lease so failed processes can be recovered, and the same provider idempotency key. Both reserve capacity against a shared daily send limit before contacting Resend. Reserve conservatively on an uncertain response and leave emails queued when the limit is reached. Store the time of the first attempt to apply the provider's deduplication window to uncertain sends.

## Monthly budget

- **Expected operating cost: $8 per month** before taxes, domain costs, or overages. One always-on Render backend costs $7. One short-running retry job is expected to stay at its $1 monthly minimum. Neon and Resend stay free within their allowances.
- **Paid pilot budget target: $10 per month.** The $2 buffer is not an invoice cap. The deployment owner reviews shared Render usage weekly and before large class sessions, sets build overages to $0, and checks the forecast at 4 GB of monthly workspace egress. If the forecast threatens the buffer, pause the retry job and keep on-screen receipts, then downgrade the web service if needed to reduce future spend. Review charges already incurred separately. Use an existing sending domain we are authorized to verify.
- At 80 students and one submission per student in each of four weeks, expect about 320 receipt emails. Resend Free allows 100 per day and 3,000 per month. Queue emails above the daily allowance while continuing to issue on-screen receipts.
- Pilot with Render Free, Neon Free, and on-screen receipts before enabling paid services. If the ceiling must be a hard cap, keep the pilot on Render Free without a payment method and use on-screen receipts only. Free service limits can delay or interrupt service.

[Render pricing](https://render.com/pricing) · [Render build limits](https://render.com/docs/build-pipeline) · [Render bandwidth](https://render.com/docs/outbound-bandwidth) · [Render Free limits](https://render.com/docs/free) · [Resend pricing](https://resend.com/pricing)

## Week 4 acceptance checks

Verify that completed runs save and unknown, unfinished, mismatched, expired, or revoked assignments cannot accept a new submission. Drop the response after a save, refresh, and recover one minimal receipt, including after the assignment closes. Verify that altered retries cannot change the record and shared-browser cleanup removes identity and recovery access. Test a classroom-sized batch, simultaneous mail claims, the daily mail limit, an outage, a regular school day, and a holiday. Confirm that failed mail leaves the record visible to the teacher and in Excel. Review measured usage before enabling paid services.
