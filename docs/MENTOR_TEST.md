# Mentor review test (assumption A-004)

Cheapest check of "mentors will review weekly" (goals.md). Two mentors, 30 minutes each, demo mode, before 2026-12-18.

**Prepare** (facilitator, 5 min):

```bash
npm run build && DEMO_MENTOR_TEST=true npm start
```

Five sample requests wait at `/dashboard/mentor/queue`; one is deliberately thin. Restart the server before the second mentor, which restores all five.

**Say this first:** "The attached files are placeholders and will not open. Judge from the description, and tell me what you would have wanted to see." This test therefore does not measure the time spent reading evidence; ask for that estimate in the last row.

**Ask the mentor:** "Review these five requests as you would for your own students." Do not help unless they are stuck for 2 minutes.

| Record | Mentor 1 | Mentor 2 |
|---|---|---|
| Minutes for all five | | |
| Places they hesitated or asked for help | | |
| Evidence they wanted but could not see | | |
| "Would you do this weekly?" (yes / no, and why) | | |
| Days they think a review would really take | | |

**Pass:** both finish in under 25 minutes and say they would do it weekly. **Fail:** change the review flow or recruit different mentors before the pilot; record the decision in blueprint §14.

Collect no student personal data. Note mentors' names only with their consent.
