# RFC 0001: Email notifications (NOTIF-04)

Status: proposed, needs a provider decision.

Add a scheduled server job that reads unsent rows from `notifications` (new `emailed_at` column) and sends them through a transactional email provider. Users get an opt-out in Settings. Needs: provider account and key, verified sending domain, institution approval.
