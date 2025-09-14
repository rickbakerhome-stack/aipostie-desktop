# AIPostie Desktop – Fuller Demo

## Prereqs
- Node.js 18+ (you have 22, great)
- macOS/Windows/Linux

## Install
```bash
npm i
```

## Run (dev)
```bash
npm run dev
```

## Build
```bash
npm run build
```

## Where data lives
Local SQLite DB at the OS user data folder, e.g.:
- macOS: `~/Library/Application Support/AIPostie/aipostie.db`
- Windows: `%APPDATA%/AIPostie/aipostie.db`
- Linux: `~/.config/AIPostie/aipostie.db`

## Wire to your server
Replace the TODO in `electron/main.js` `messages:send` with an API call.
Create a timer to fetch new inbox messages for the saved `myCode` and insert them with `direction='inbox'`.
