# RFC 0002: Rate limiting and Content-Security-Policy

Status: partly built (database submission limits; report-only CSP). Open: sign-in, search and waitlist limits; enforcing the CSP.

Limit sign-in, search, submissions and the waitlist at the hosting edge or with a shared counter store (in-memory limits do not work across serverless instances). Add CSP in report-only mode first; the landing page and theme script need hashes or nonces. Needs a hosting decision.
