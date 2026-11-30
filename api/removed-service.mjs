// Retired offerings must not remain indexable through stale external links.
export default function handler(req, res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(410).send('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Service no longer listed</title><h1>This service is no longer listed</h1><p><a href="/services/">View current recovery services</a></p></html>');
}
