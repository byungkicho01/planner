# Master Financial Planner (hosted)

This folder is the whole app. Everything you enter stays in your browser and, if you turn on sync, in a hidden app
folder in your own Google Drive. Nothing personal is in these files.

## Put it online (GitHub Pages, free)
1. Sign in at github.com (or create a free account).
2. New repository: name it `planner`, Public, then Create repository.
3. Click "uploading an existing file", drag in every file from this folder, then Commit changes.
4. Settings > Pages: Source "Deploy from a branch", Branch `main`, folder `/ (root)`, Save.
   About a minute later the app is at https://YOUR-NAME.github.io/planner/

## Google sign-in ID (for sync, once)
1. console.cloud.google.com, signed in with the Google account you'll sync with: create a project (any name).
2. APIs & Services > Library: Google Drive API > Enable.
3. Google Auth Platform (OAuth consent screen) > Get started: app name, your email, Audience External, Create.
4. Audience > Test users > Add users: your Google address.
5. Clients > Create client: Web application; Authorized JavaScript origins: https://YOUR-NAME.github.io
   (no path, no slash at the end). Create, then copy the Client ID (ends in .apps.googleusercontent.com).
   Optional: paste it into config.js here so no device asks for it.

## Move your data in and turn on sync
1. In your current copy (the file on your computer): Income & spending > Accounts & data > Download backup.
2. Open https://YOUR-NAME.github.io/planner/ and choose "restore a backup" on the first screen.
3. Sidebar: "Sync is off · Set up" (on a phone: More > Sync between devices). Paste the Client ID, name the
   device, optionally set a passphrase, Turn on sync.
4. In the sync screen, "Copy a setup link" and open it on your phone (Chrome: Share > Send to your devices).
   Turn on sync there with the same Google account (and passphrase). Chrome menu > Add to home screen.

## Update
Upload a newer build over these files (keep your config.js). Upload index.html, sw.js and xlsx.js together:
xlsx.js is the Excel reader, fetched only when an Excel file is imported. An open copy of the app shows
"A newer version of the planner is ready" with a Reload button once the new files are online.

## Security notes
- index.html carries a Content-Security-Policy line near the top: it lists a fingerprint of every script in the page, so
  nothing else can run, and it names the only sites the page may contact (Bank of Canada, US Treasury, TMX, Google).
  If any script inside index.html is edited, the fingerprints must be recalculated, or that script will not run.
- Data from a backup, from Google Drive or from the browser's storage is cleaned before it is used (window.MFP_CLEAN).
- The sync passphrase is never stored: the browser keeps a key made from it that cannot be read back. The Google
  sign-in is kept in memory only, so sync asks for one tap each time the app is opened.

## One app, two layouts
The same files serve a computer and a phone. On a screen up to 760 px wide the app opens on "At a glance",
moves the three parts to a bar at the bottom, turns wide tables into lists and puts backup, restore, sync and
appearance under More. On a computer the same things are under Settings in the sidebar.
