-- Uploaded evidence that no record refers to. Report only: review before removing anything.
-- Files uploaded in the last day are skipped because a submission may still be in progress.
SELECT o.name
FROM storage.objects o
WHERE o.bucket_id = 'evidence'
  AND coalesce(to_jsonb(o)->>'created_at', '1970-01-01')::timestamptz < now() - interval '1 day'
  AND NOT EXISTS (SELECT 1 FROM public.evidence_files e WHERE e.storage_path IN (o.name, 'evidence/' || o.name))
ORDER BY o.name;
