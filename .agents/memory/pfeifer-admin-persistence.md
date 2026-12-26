---
name: Pfeifer admin changes must survive deploys
description: Staging deploy overwrites every file except uploads/ and the PHP config; where admin-made server changes can live.
---

The deploy syncs the built site with delete, excluding only `uploads/` and the bridge config. Anything admin writes elsewhere (including `.htaccess`) is lost on the next push.

**Why:** admin-published redirects were once written into `.htaccess` and would have vanished on deploy.

**How to apply:** store runtime state in MySQL or `uploads/`. Keep built-in redirects as `RewriteRule`, not `Redirect`: Apache applies `Redirect` even when an earlier admin override should win. Test `.htaccess` changes with real Apache (`nix-shell -p apacheHttpd php mariadb`), not PHP's built-in server.
