# Waynote

[Make a postcard](https://alymahryn.github.io/waynote/)

Pick a landscape, write a short memory and download a 1280 × 960 PNG. Try turning a quick note like “We missed the ferry. Walked back with warm bread.” into a postcard using your own AI account.

![The coastal postcard and editor](docs/preview.png)

## How it works

The three scenes are original Canvas drawings. A seeded grain pattern keeps each print consistent. Editing, rendering and downloading work without signing in. The editor keeps changes in memory, so download your postcard before leaving.

**Connect your AI** opens TensorPass’s account picker. Connecting alone sends no note. Choose a tone and click **Rewrite** to send the message and writing instructions using your account. The place and sign-off fields stay out of the prompt. Review the result, discard it or apply it. Undo restores the last draft.

The React UI uses AiConnectProvider and useAiConnect. The SDK’s client.fetch translates the chat completions request into a wallet request. The site supplies no provider key. See [the editor](src/app.jsx) and [the artwork](src/art.js).

## Development

Use Node.js 26, npm and Google Chrome.

```sh
npm ci
npm run build
npm test
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000. GitHub Pages serves the built docs directory. The Chrome test uses the actual SDK and a simulated wallet response, so it requires no paid account. It covers layout widths, scene changes, download, the connection picker, a rewrite and undo.

Built by Mahryn with AI assistance. [Third-party credits](docs/credits.txt).
