# AI Connections – chatbots for small businesses

AI Connections is an AI agency idea I started working on in 2024: build customer service
chatbots for small businesses so they can answer customers 24/7 like the big companies do.

This repo is the **front end**: the agency's landing page and an embeddable chat widget that any
business can add to their website with one `<script>` tag. The AI part lives in
[CHATBOTSERVER](https://github.com/luke-malone/CHATBOTSERVER).

![Chat widget on the AI Connections demo page](docs/screenshot.jpg)

## Features

- **One-line install** – a business just pastes a script tag into their site
- **Customisable** – bot name, colour and which business's knowledge to use are set with `data-` attributes
- **No frameworks** – plain HTML, CSS and JavaScript, so it works on WordPress, Wix or a hand-made site
- **Safe rendering** – messages are added with `textContent`, so nothing typed in the chat can inject HTML
- **Handles errors** – shows a friendly message if the server is down instead of breaking the page

## How it works

```
Customer's browser                         CHATBOTSERVER (Flask)               OpenAI
┌──────────────────┐   POST /start         ┌──────────────────────┐
│  chat-widget.js  │ ───────────────────▶  │ loads the business's │
│                  │   POST /chat          │ knowledge + tone     │ ──────▶  GPT model
│                  │ ◀───────────────────  │ keeps chat history   │ ◀──────
└──────────────────┘   { reply }           └──────────────────────┘
```

1. When the chat opens, the widget calls `/start` with the business name (e.g. `northern-thread`) and gets back a greeting.
2. Each message is sent to `/chat`. The server adds the business's information to the prompt so the bot only answers using that.
3. The reply is shown in the chat window.

## Adding the widget to a website

```html
<script src="widget/chat-widget.js"
        data-server="https://your-chatbot-server.com"
        data-bot="northern-thread"
        data-title="Northern Thread"
        data-colour="#2f6fed"></script>
```

## Running it locally

1. Start the [chatbot server](https://github.com/luke-malone/CHATBOTSERVER) on port 8080 (instructions in its README).
2. Serve this folder:
   ```bash
   python -m http.server 8000
   ```
3. Open http://localhost:8000 and click the chat button in the corner.

## Project structure

```
index.html              landing page for the agency + demo
css/style.css           landing page styles
widget/chat-widget.js   the embeddable chat widget (styles included)
docs/screenshot.jpg     screenshot for this README
```

## History

The first version (Feb 2024) used a no-code chatbot builder's widget. I've since removed that and
written my own widget and backend so the whole project is my own code.

## What I learned

- How to build something that runs inside *someone else's* website (no globals, injected styles, one file)
- Talking to a REST API from the browser with `fetch` and handling errors properly
- Why CORS matters, and how to lock the API down so only the business's own site can use it

## Next steps

- Host a live demo (GitHub Pages for this page + a hosted server)
- Let businesses upload their own FAQ document instead of writing a Markdown file
- Save conversations so a business can see what customers are asking about
