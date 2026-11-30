/*
 * AI Connections chat widget
 *
 * Drop this onto any website with one script tag:
 *
 *   <script src="chat-widget.js"
 *           data-server="https://your-chatbot-server.com"
 *           data-bot="northern-thread"
 *           data-title="Northern Thread"
 *           data-colour="#2f6fed"></script>
 *
 * It talks to the CHATBOTSERVER Flask API (POST /start and POST /chat).
 * No frameworks, so it works on any site, including WordPress or Wix pages.
 */
(function () {
  const script = document.currentScript;
  const config = {
    server: (script.dataset.server || "http://localhost:8080").replace(/\/$/, ""),
    bot: script.dataset.bot || "northern-thread",
    title: script.dataset.title || "Chat with us",
    colour: script.dataset.colour || "#2f6fed",
  };

  let sessionId = null;
  let busy = false;

  // ---------- styles (injected so the widget is a single file) ----------
  const style = document.createElement("style");
  style.textContent = `
    .aic-button { position: fixed; bottom: 24px; right: 24px; width: 60px; height: 60px;
      border-radius: 50%; border: none; background: ${config.colour}; color: #fff;
      font-size: 26px; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.25); z-index: 9999; }
    .aic-panel { position: fixed; bottom: 96px; right: 24px; width: 340px; max-width: calc(100vw - 32px);
      height: 460px; max-height: calc(100vh - 120px); display: none; flex-direction: column;
      background: #fff; border-radius: 14px; overflow: hidden; z-index: 9999;
      box-shadow: 0 8px 30px rgba(0,0,0,.2); font-family: system-ui, sans-serif; font-size: 14px; }
    .aic-panel.aic-open { display: flex; }
    .aic-header { background: ${config.colour}; color: #fff; padding: 14px 16px; font-weight: 600;
      display: flex; justify-content: space-between; align-items: center; }
    .aic-close { background: none; border: none; color: #fff; font-size: 20px; cursor: pointer; }
    .aic-messages { flex: 1; overflow-y: auto; padding: 12px; background: #f6f7fb; }
    .aic-msg { max-width: 80%; padding: 8px 12px; margin: 6px 0; border-radius: 12px;
      line-height: 1.4; white-space: pre-wrap; word-wrap: break-word; color: #1d1d1f; }
    .aic-bot { background: #fff; border: 1px solid #e3e5ec; }
    .aic-user { background: ${config.colour}; color: #fff; margin-left: auto; }
    .aic-error { background: #fdecec; border: 1px solid #f5c2c2; }
    .aic-form { display: flex; border-top: 1px solid #e3e5ec; }
    .aic-input { flex: 1; border: none; padding: 12px; font-size: 14px; outline: none; }
    .aic-send { border: none; background: none; color: ${config.colour}; font-weight: 600;
      padding: 0 16px; cursor: pointer; }
    .aic-send:disabled { opacity: .4; cursor: default; }
  `;
  document.head.appendChild(style);

  // ---------- HTML ----------
  const button = document.createElement("button");
  button.className = "aic-button";
  button.setAttribute("aria-label", "Open chat");
  button.textContent = "💬";

  const panel = document.createElement("div");
  panel.className = "aic-panel";
  panel.innerHTML = `
    <div class="aic-header"><span class="aic-title"></span>
      <button class="aic-close" aria-label="Close chat">×</button></div>
    <div class="aic-messages" aria-live="polite"></div>
    <form class="aic-form">
      <input class="aic-input" placeholder="Type a message..." maxlength="1000" autocomplete="off">
      <button class="aic-send" type="submit">Send</button>
    </form>`;
  panel.querySelector(".aic-title").textContent = config.title;

  document.body.append(button, panel);

  const messages = panel.querySelector(".aic-messages");
  const form = panel.querySelector(".aic-form");
  const input = panel.querySelector(".aic-input");
  const sendButton = panel.querySelector(".aic-send");

  // textContent (not innerHTML) so nothing the bot or user types can inject HTML
  function addMessage(text, who) {
    const bubble = document.createElement("div");
    bubble.className = `aic-msg aic-${who}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  }

  async function post(path, body) {
    const response = await fetch(config.server + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Something went wrong");
    return data;
  }

  async function startChat() {
    try {
      const data = await post("/start", { bot: config.bot });
      sessionId = data.session_id;
      addMessage(data.greeting, "bot");
    } catch (err) {
      addMessage("Sorry, the chat isn't available right now. Please try again later.", "error");
    }
  }

  function setBusy(value) {
    busy = value;
    sendButton.disabled = value;
  }

  button.addEventListener("click", () => {
    const opening = !panel.classList.contains("aic-open");
    panel.classList.toggle("aic-open");
    if (opening) {
      input.focus();
      if (!sessionId && messages.childElementCount === 0) startChat();
    }
  });

  panel.querySelector(".aic-close").addEventListener("click", () => {
    panel.classList.remove("aic-open");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;

    addMessage(text, "user");
    input.value = "";
    setBusy(true);
    const typing = addMessage("Typing...", "bot");

    try {
      if (!sessionId) await startChat();
      if (!sessionId) {
        typing.remove(); // startChat already showed an error
        return;
      }
      const data = await post("/chat", { session_id: sessionId, message: text });
      typing.textContent = data.reply;
    } catch (err) {
      typing.remove();
      addMessage(err.message, "error");
    } finally {
      setBusy(false);
      input.focus();
    }
  });
})();
