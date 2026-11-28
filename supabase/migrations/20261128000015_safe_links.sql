-- Profile links appear on public pages: only web addresses (a "javascript:" link would run script).
-- Run after 20261128000014.
UPDATE public.profiles SET
  github_url = CASE WHEN github_url ~* '^https?://' THEN github_url END,
  linkedin_url = CASE WHEN linkedin_url ~* '^https?://' THEN linkedin_url END,
  website_url = CASE WHEN website_url ~* '^https?://' THEN website_url END
WHERE (github_url IS NOT NULL AND github_url !~* '^https?://')
   OR (linkedin_url IS NOT NULL AND linkedin_url !~* '^https?://')
   OR (website_url IS NOT NULL AND website_url !~* '^https?://');
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_web_links;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_web_links CHECK (
  (github_url IS NULL OR github_url ~* '^https?://') AND
  (linkedin_url IS NULL OR linkedin_url ~* '^https?://') AND
  (website_url IS NULL OR website_url ~* '^https?://'));
