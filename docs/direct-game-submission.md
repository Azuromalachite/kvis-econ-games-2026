# Issue 2 · Direct submission and receipt delivery

Draft proposal for review. This follows the server-recorded gameplay proposed in Issue 1 and revises the handoff described in the [Portal submission design](portal-submission-flow.md). [PR #122](https://github.com/Azuromalachite/kvis-econ-games-2026/pull/122) remains the Week 4 prototype.

## Submit from the ending screen

1. The student reviews their first name, surname, and student number, then clicks **Submit Play Record**. Preserve leading zeros. If email is enabled, confirm the receipt address. The game sends the run ID and student details over HTTPS without a file upload or Teams assignment.
2. Render checks the run token and confirms a valid ending. It builds the result from the decisions the server recorded under Issue 1. Student identity is self-reported. The same backend records and accepts the run, so this design does not require a public/private key pair. Exclude MAC addresses.
3. Neon saves the submission and optional email job in one transaction. Display the receipt number immediately after the commit. Retrying the same submission returns the original receipt.
4. Resend attempts email delivery independently. A failure leaves the saved result available. The signed-in teacher can review results and download an Excel workbook with Results and Decisions sheets linked by run ID.

## Receipt retries · Thailand time (UTC+7)

| Day | Retry schedule |
| --- | --- |
| School working day | Hourly, 08:00 through 17:00 |
| Weekend or school holiday | Once at 09:00 |

One short Render Cron Job checks the school calendar before connecting to Neon, processes due jobs, and exits. Convert the schedule to UTC for Render. Remove the existing five-second database polling. Submissions, on-screen receipts, and the first email attempt work independently of the schedule. If an earlier email attempt may have reached Resend and its 24-hour duplicate-prevention window has expired, flag it for teacher review. [Render Cron Jobs](https://render.com/docs/cronjobs) · [Resend idempotency keys](https://resend.com/changelog/idempotency-keys)

## Monthly budget

- **Expected operating cost: $8 per month** before taxes, domain costs, or overages. One always-on Render backend costs $7. One short-running retry job is expected to stay at its $1 monthly minimum. Neon and Resend stay free within their allowances.
- **Budget ceiling: $10 per month.** The $2 buffer is not an invoice cap. Set Render build overages to $0 and monitor the Hobby workspace's outbound bandwidth. Use an existing sending domain we are authorized to verify.
- At 80 students and one submission per student in each of four weeks, expect about 320 receipt emails. Resend Free allows 100 per day and 3,000 per month. Queue emails above the daily allowance while continuing to issue on-screen receipts.
- Pilot with Render Free, Neon Free, and on-screen receipts before enabling paid services. If the ceiling must be a hard cap, keep the pilot on Render Free without a payment method and use on-screen receipts only. Free service limits can delay or interrupt service.

[Render pricing](https://render.com/pricing) · [Render build limits](https://render.com/docs/build-pipeline) · [Render bandwidth](https://render.com/docs/outbound-bandwidth) · [Render Free limits](https://render.com/docs/free) · [Resend pricing](https://resend.com/pricing)

## Week 4 acceptance checks

Verify that a completed run saves, unknown and unfinished runs are rejected, and a retry produces one receipt. Test a classroom-sized batch, an email outage, a regular school day, and a holiday. Confirm that a failed email leaves the result and decision history visible in the teacher dashboard and Excel export. Review measured usage before enabling the paid backend or retry job.
