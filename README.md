# BotC Live Helper

A small Vue app for running Blood on the Clocktower in person.

- **Cards**: press a button to show a full-screen message to a player.
- **Characters**: press any character on the chosen script to show its player their ability. Swipe to turn over to the next or previous one.
- **Bag**: pick the characters in play. It counts them against the setup rules, and confirming leaves only those characters on the night order.
- **Night order**: who wakes when on the first night and the other nights, with the official Storyteller reminders. Hide characters that are not in play to shorten the list, and press one to see its card.
- **Custom scripts**: create a script in the app, edit a copy of an official one, or import the official JSON as a file or pasted text. Homebrew characters in the JSON work too, and can then be used in other scripts. Scripts are kept in the browser on that device.
- **Share a script**: the Storyteller shows a code of 4 letters, and players who enter it get the script on their own device. A script can also be saved as a JSON file for other tools.

## Run

```sh
npm install
npm run dev
```

Use `npm run dev -- --host` to open it from a phone on the same network.

Edit `src/cards.js` to change the cards. Their art is drawn in `art/` and saved as images in `src/art/`, so phones do not have to draw it. After changing a drawing, colour or frame, run `npm run art`.

## Official art and text

Art and ability text load at runtime from the [assets The Pandemonium Institute hosts for community tools](https://release.botc.app/resources), so the app needs a connection. No copies are kept in this repository. Their use is subject to the [Community Created Content Policy](https://bloodontheclocktower.com/pages/community-created-content-policy). This is an unofficial, non-commercial fan project.

## Sharing

Scripts go straight from one device to the other with [PeerJS](https://peerjs.com). Its free public server only connects the two by the code, and relays the encrypted data if their networks do not allow a direct connection.

## Deploy

Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. This needs **Settings > Pages > Source** set to **GitHub Actions** once.
