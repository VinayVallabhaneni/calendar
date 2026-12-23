# Vijayawada calendar
React 18 + Tailwind CSS 3 + Vite. Needs Node 18+ to build.

    npm install
    npm run dev       # local development
    npm test          # logic tests
    npm run build     # production site in dist/

## Deploy (pick one)
- Netlify Drop (no install): open https://app.netlify.com/drop and drag in the unzipped deploy folder.
- Vercel: import the repository; Vite is detected automatically.
- GitHub Pages: push to `main`, then set Settings > Pages > Source to "GitHub Actions".

Once hosted over https you can install it: Chrome menu > "Add to Home screen" (Android), Safari Share > "Add to Home Screen" (iPhone).

## Good to know
- Times are always India Standard Time.
- Tasks are stored in each browser. Use "Back up" / "Restore" to move them.
- Reminders ring only while the app is open. Use "Export to phone calendar" for alarms when it is closed.
- Only fixed-date holidays are listed. Monthly tasks on the 29th-31st skip months without that date.
