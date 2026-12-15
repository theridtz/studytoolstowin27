# GRASP · My Error Log

Static, browser-local app. Serve dist with an HTTP server on localhost or host it at an HTTPS origin. There are no application server endpoints or required environment variables. For local testing run `python3 -m http.server 8000 --directory dist`. Run `node test.cjs` on Node 24 to test scheduling, filtering and ZIP round trips. On Vercel choose Other, no build command and dist as output.

The log uses IndexedDB per browser profile and origin. Export a full backup before switching domains, devices or browsers. ZIPs contain private work in readable form. Restoring merges entries by ID, keeping existing entries. The sample log is temporary. PDF.js renders uploaded worksheets locally. See the included third-party notices.
