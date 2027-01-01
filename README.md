# Church live page

The feast page for St Antony's Church, Punjai Puliampatti: countdown, live link, Google Maps, invitation, the three feasts and the Mass times.

## Put it online (Mac)

    sh deploy.sh

It installs the GitHub and Render command line tools if they are missing, opens the browser for each sign-in,
makes the GitHub repo, and creates a free Render static site. It prints the address at the end.
Run it again after any change.

## Change the YouTube link

    sh set-live-link.sh "https://youtube.com/live/..."

Only `youtube.com` and `youtu.be` links are accepted. With no link, the page says the link is coming.

Without these scripts: edit the one line in `public/live-link.txt`, push, then press Manual Deploy on Render.
Render redeploys by itself on a push only when GitHub is connected in your Render account.

## See it on this computer

    sh build.sh
    python3 -m http.server 8000 -d dist

Open http://localhost:8000

## Notes

`render.yaml` holds the same settings for anyone who prefers New > Blueprint in the Render Dashboard.

With a custom domain, set the environment variable `SITE_URL` to it, such as `https://example.org`.

## Other changes

- Date or time: `START` in `public/app.js`, `DTSTART` and `DTEND` in `public/event.ics` (the calendar file, in UTC: 12:00 there is 5.30 pm in India), and the text in `public/index.html` and `public/invitation.html`.
- Thank-you pop-up: edit the words in the `<dialog id="thanks">` block in `public/index.html`. It stays open for at least 2 seconds (`HOLD` in `public/app.js`). To stop it opening, delete the whole `<dialog>` block and the thank-you part of `public/app.js`.
- Map pin: the Google Maps link in `public/index.html`.
- Invitation: replace `public/Church_Invitation.pdf` and the two pictures `public/img/invitation-1.webp` and `-2.webp`. The feasts, names and Mass times are also text in `public/index.html`.
