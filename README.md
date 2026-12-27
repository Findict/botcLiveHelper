# BotC Live Helper

A small Vue app for running Blood on the Clocktower in person.

- **Cards**: press a button to show a full-screen message to a player.
- **Characters**: press any Trouble Brewing character to read what it does.

## Run

```sh
npm install
npm run dev
```

Use `npm run dev -- --host` to open it from a phone on the same network.

Edit `src/cards.js` to change the cards and `src/troubleBrewing.js` to change the descriptions.

## Deploy

Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. This needs **Settings > Pages > Source** set to **GitHub Actions** once.
