# Pfeifer Building: launch checklist

**Who:** **You** = you or whoever manages SiteGround and Google. **Agent** = ask me in this chat.

**Rule for the day:** if the site is broken and not fixed within 30 minutes, go to "Put WordPress back".

## Before launch day

**Content**
- [ ] You: fill the empty photo boxes (Admin → Photo galleries → Inline page photos)
- [ ] You: replace the two broken pictures on the Decks page
- [ ] You: confirm the employment form opens in a private window without a sign-in
- [ ] You: have the privacy policy and terms reviewed
- [ ] Agent: add the Service Area map, if you want it
- [ ] Agent: check every old web address has a page or redirect

**Accounts**
- [ ] You: in Google Cloud, add to the sign-in client:
  - Origin: `https://pfeiferbuild.com`
  - Redirect: `https://pfeiferbuild.com/api/bridge/google-callback.php`
- [ ] You: in Cloudflare Turnstile (if used), add `pfeiferbuild.com`
- [ ] You: confirm you can sign in to SiteGround, GitHub, Google Tag Manager, Google Ads and Search Console
- [ ] You: list anything else in the live folder that must stay (for example Google verification files or extra folders)

**Publishing**
- [ ] Agent: prepare publishing to the live folder, keeping the test site as it is
- [ ] You: make the one GitHub edit the agent gives you
- [ ] Agent: prepare, but do not publish, the search-engine and `www` changes

## Launch day

Pick a weekday morning when the office can answer the phone.

**1. Back up**
- [ ] You: SiteGround → Site Tools → Security → Backups → create a backup
- [ ] You: download a copy of the WordPress files and database
- [ ] You: stop making changes in WordPress and test-site Admin

**2. Move over your photos and settings**
- [ ] You: make a new database for the live site and copy the test database into it
- [ ] You: copy the test site's `uploads` folder to the live folder
- [ ] You: copy `api/bridge/config.php` to the live folder, then set the new database details and `public_origin` to `https://pfeiferbuild.com`

A separate database keeps later experiments on the test site off the live site.

**3. Switch**
- [ ] You: move the WordPress files into a folder outside the live web folder (do not delete them)
- [ ] Agent: publish the new site to the live folder, with search engines allowed
- [ ] You: SiteGround → Speed → Caching → purge the cache

Publishing removes files in the live folder that are not part of the new site, apart from `uploads` and `config.php`. That is why WordPress is moved out first.

## Test right away

- [ ] Home page and several service pages load on a phone and a computer
- [ ] `www.pfeiferbuild.com` ends up at `pfeiferbuild.com`
- [ ] A few old addresses land on the right pages
- [ ] Contact form arrives at the office inbox
- [ ] Phone and email links work
- [ ] Admin sign-in works, and your photos are there
- [ ] Change one photo in Admin, confirm it shows, then change it back
- [ ] Employment form opens

**Ads and tracking**
- [ ] You: enter `GTM-K74GJCBZ` under Admin's analytics settings
- [ ] You: in Google Tag Manager preview, confirm the Google Ads tag fires
- [ ] You: send a test form and tap the phone number, then confirm both are counted as before

## Put WordPress back

1. [ ] Move the new site's files out of the live folder
2. [ ] Move the WordPress files back
3. [ ] Purge the SiteGround cache
4. [ ] Restore the SiteGround backup if anything is still wrong

## The following weeks

- [ ] You: submit `https://pfeiferbuild.com/sitemap.xml` in Search Console
- [ ] You: check Search Console weekly for missing pages; add redirects in Admin → 404s and redirects
- [ ] You: watch ad results and form leads for any drop
- [ ] You: keep the WordPress backup for at least 90 days
