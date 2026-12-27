# BotC Live Helper

A small Vue app for running Blood on the Clocktower in person.

- **Cards**: press a button to show a full-screen message to a player.
- **Characters**: press any Trouble Brewing, Bad Moon Rising or Sects & Violets character to show its player their ability.

## Run

```sh
npm install
npm run dev
```

Use `npm run dev -- --host` to open it from a phone on the same network.

Edit `src/cards.js` to change the cards.

## Official art and text

Art and ability text load at runtime from the [assets The Pandemonium Institute hosts for community tools](https://release.botc.app/resources), so the app needs a connection. No copies are kept in this repository. Their use is subject to the [Community Created Content Policy](https://bloodontheclocktower.com/pages/community-created-content-policy). This is an unofficial, non-commercial fan project.

## Deploy

Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. This needs **Settings > Pages > Source** set to **GitHub Actions** once.
